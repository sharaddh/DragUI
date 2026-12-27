import { isLockExpired } from "./componentLockController.js";
import Component from "../models/Component.js";
import ComponentVersion from "../models/ComponentVersion.js";
import * as componentService from "../services/componentService.js";
import ComponentManifest
from "../models/ComponentManifest.js";
import slugify from "slugify";
import extractProps from "../utils/extractProps.js";
import extractDependencies from "../utils/extractDependencies.js";
import { saveTemplate } from "../services/templateService.js";
import { renderThumbnail } from "../services/renderThumbnail.js";
import { buildManifest } from "../services/manifestService.js";
/*
/*
=====================================
CREATE COMPONENT
=====================================
*/
export const create = async (req, res) => {
  try {
    const component = await componentService.createComponent(
      req.body,
      req.adminId
    );

    res.status(201).json({
      success: true,
      component,
    });
  } catch (error) {
    console.error("Component creation failed:", error.message);

    res.status(500).json({
      success: false,
      message: error.message || "An unknown server error occurred",
    });
  }
};

/*
=====================================
GET ALL COMPONENTS
=====================================
*/

export const getAll = async (req, res) => {
  try {
    const requestedPage = Number.parseInt(req.query.page, 10);
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 100)
      : 20;

    const skip = (page - 1) * limit;

    const filter = {};
    if (["published", "draft", "archived"].includes(req.query.status)) filter.status = req.query.status;
    const term = String(req.query.q || "").trim().slice(0, 100);
    if (term) {
      const literal = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["name", "slug", "label", "category"].map(field => ({
        [field]: { $regex: literal, $options: "i" },
      }));
    }
    const sorts = new Map([["updated", { updatedAt: -1 }], ["downloads", { downloads: -1 }], ["name", { name: 1 }]]);
    const query = Component.find(filter)
      .sort({ ...(sorts.get(req.query.sort) || { createdAt: -1 }), _id: 1 })
      .skip(skip).limit(limit);
    if (req.query.summary === "1") query.select("name slug category thumbnail status updatedAt version downloads");
    const [total, components] = await Promise.all([Component.countDocuments(filter), query.lean()]);

    res.json({
      success: true,

      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },

      components,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
GET SINGLE COMPONENT
=====================================
*/

export const getById = async (
  req,
  res
) => {
  try {
    const component =
      await Component.findById(
        req.params.id
      );

    if (!component) {
      return res.status(404).json({
        success: false,
        message:
          "Component not found",
      });
    }

    res.json({
      success: true,
      component,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
SEARCH
=====================================
*/

export const search = async (
  req,
  res
) => {
  try {
    const {
      q = "",
      category,
      type,
      status,
    } = req.query;

    const query = {};

    if (q) {
      query.$or = [
        {
          name: {
            $regex: q,
            $options: "i",
          },
        },
        {
          label: {
            $regex: q,
            $options: "i",
          },
        },
      ];
    }

    if (category)
      query.category = category;

    if (type)
      query.type = type;

    if (status)
      query.status = status;

    const components =
      await Component.find(query)
        .sort({
          createdAt: -1,
        });

    res.json({
      success: true,
      components,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
UPDATE
=====================================
*/
/*
=====================================
UPDATE COMPONENT
=====================================
*/
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, category, type, description } = req.body;

    const existingComponent = await Component.findById(id);
    if (!existingComponent) return res.status(404).json({ success: false, message: "Not found" });

    if (existingComponent.lockedBy && String(existingComponent.lockedBy) !== String(req.adminId)
        && !isLockExpired(existingComponent.lockedAt)) {
      return res.status(409).json({ message: "Another administrator holds the edit lock." });
    }
    let updatedTemplatePath = existingComponent.template;
    let newSlug = existingComponent.slug;

    if (name && name !== existingComponent.name) {
      newSlug = slugify(name, { lower: true, strict: true }) || existingComponent.slug;
      if (await Component.exists({ slug: newSlug, _id: { $ne: id } })) {
        return res.status(409).json({ message: "This component name is already in use." });
      }
    }

    if (code) {
      const template = await saveTemplate({
        type: type || existingComponent.type || "components",
        slug: newSlug,
        code,
        name: name || existingComponent.name
      });
      updatedTemplatePath = template.path;
    }

    const providedProps = Array.isArray(req.body.props) ? req.body.props : null;
    const updatedProps =
      providedProps
        ? providedProps
        : code
          ? extractProps(code)
          : existingComponent.props;
    const updatedDependencies = code ? extractDependencies(code) : existingComponent.dependencies;

    // 1. Update the database
    const updatedComponent = await Component.findByIdAndUpdate(
      id,
      {
        ...req.body,
        slug: newSlug,
        template: updatedTemplatePath,
        props: updatedProps,
        dependencies: updatedDependencies,
      },
      { new: true }
    );

    if (code && code !== existingComponent.code) {
      try {
        const thumbnail = await renderThumbnail(updatedComponent);
        if (thumbnail?.url) {
          updatedComponent.thumbnail = thumbnail.url;
          updatedComponent.thumbnailPublicId = thumbnail.publicId;
          await updatedComponent.save();
        }
      } catch (error) {
        console.warn("Thumbnail skipped:", error.message);
      }
    }
    await buildManifest(updatedComponent).catch(error => console.warn("Manifest update failed:", error.message));

    res.json({
      success: true,
      component: updatedComponent,
    });
  } catch (error) {
    console.error("Component update failed:", error.message);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Another component with this name already exists." });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};
/*
=====================================
DELETE
=====================================
*/

export const remove = async (
  req,
  res
) => {
  try {
    const component =
      await Component.findByIdAndDelete(
        req.params.id
      );

    if (!component) {
      return res.status(404).json({
        success: false,
        message:
          "Component not found",
      });
    }

    res.json({
      success: true,
      message:
        "Component deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
CLONE COMPONENT
=====================================
*/

export const clone = async (
  req,
  res
) => {
  try {
    const component =
      await Component.findById(
        req.params.id
      );

    if (!component) {
      return res.status(404).json({
        success: false,
        message:
          "Component not found",
      });
    }

    const clone =
      await Component.create({
        ...component.toObject(),

        _id: undefined,
        createdAt: undefined, updatedAt: undefined,
        createdBy: req.adminId, downloads: 0, usageCount: 0,
        lockedBy: null, lockedAt: null, featured: false,

        name:
          component.name +
          " Copy",

        slug:
          component.slug +
          "-copy-" +
          Date.now(),

        status: "draft",
      });

    res.json({
      success: true,
      clone,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
PUBLISH
=====================================
*/

export const publish = async (
  req,
  res
) => {
  try {
    const component =
      await Component.findByIdAndUpdate(
        req.params.id,
        {
          status:
            "published",
        },
        {
          new: true,
        }
      );

    res.json({
      success: true,
      component,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
DRAFT
=====================================
*/

export const draft = async (
  req,
  res
) => {
  try {
    const component =
      await Component.findByIdAndUpdate(
        req.params.id,
        {
          status: "draft",
        },
        {
          new: true,
        }
      );

    res.json({
      success: true,
      component,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
=====================================
VERSIONS
=====================================
*/

export const getVersions =
  async (req, res) => {
    try {
      const versions =
        await ComponentVersion.find(
          {
            componentId:
              req.params.id,
          }
        ).sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        versions,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  };
  export const getHealth =
async (
 req,
 res
) => {

 try {

   const manifest =
     await ComponentManifest.findOne({
       component:
         req.params.id
     });

   res.json({
     success:true,
     manifest
   });

 } catch(error){

   res.status(500).json({
     success:false,
     message:error.message
   });

 }

};

export const publishComponent =
async(
 req,
 res
)=>{

 try{

  const component =
   await Component.findById(
    req.params.id
   );

  if(!component){

   return res.status(404)
   .json({
    message:
    "Component not found"
   });

  }

  component.status =
   "published";

  await component.save();

  res.json({
   success:true,
   component
  });

 }catch(error){

  res.status(500).json({
   message:
   error.message
  });

 }

};

export const archiveComponent = async (req, res) => {
  try {
    const component = await Component.findByIdAndUpdate(
      req.params.id,
      { status: "archived" },
      { new: true }
    );

    if (!component) {
      return res.status(404).json({
        success: false,
        message: "Component not found",
      });
    }

    res.json({ success: true, component });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getManifest = async (req, res) => {
  try {
    const component = await Component.findById(req.params.id);
    if (!component) {
      return res.status(404).json({
        success: false,
        message: "Component not found",
      });
    }

    let manifest = await ComponentManifest.findOne({
      component: component._id,
    });

    if (!manifest) {
      manifest = await buildManifest(component).catch(() => null);
    }

    res.json({ success: true, manifest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
