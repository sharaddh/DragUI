import { create } from "zustand";

const clone = (obj) => JSON.parse(JSON.stringify(obj));

const INITIAL_TREE = {
  id: "root",
  type: "div",
  props: { padding: "24px", backgroundColor: "#ffffff" },
  children: [],
};

export const useBuilderStore = create((set, get) => ({
  history: [],
  future: [],

  tree: clone(INITIAL_TREE),

  selectedId: null,
  selectedIds: [],

  currentProjectId: null,
  projectName: "My Project",
  isPublic: false,
  isMarketplace: false,
  projectDescription: "",

  setProjectMeta: ({ projectId, name, isPublic, isMarketplace, description } = {}) =>
    set((state) => ({
      currentProjectId:
        projectId !== undefined ? projectId : state.currentProjectId,
      projectName: name !== undefined ? name : state.projectName,
      isPublic: isPublic !== undefined ? isPublic : state.isPublic,
      isMarketplace:
        isMarketplace !== undefined ? isMarketplace : state.isMarketplace,
      projectDescription:
        description !== undefined ? description : state.projectDescription,
    })),

  replaceTree: (tree, meta = {}) =>
    set((state) => ({
      tree: tree ? clone(tree) : clone(INITIAL_TREE),
      history: [],
      future: [],
      selectedId: null,
      selectedIds: [],
      currentProjectId:
        meta.projectId !== undefined ? meta.projectId : state.currentProjectId,
      projectName: meta.name !== undefined ? meta.name : state.projectName,
      isPublic: meta.isPublic !== undefined ? meta.isPublic : state.isPublic,
      isMarketplace:
        meta.isMarketplace !== undefined ? meta.isMarketplace : state.isMarketplace,
      projectDescription:
        meta.description !== undefined
          ? meta.description
          : state.projectDescription,
    })),

  resetProject: () =>
    set({
      tree: clone(INITIAL_TREE),
      history: [],
      future: [],
      selectedId: null,
      selectedIds: [],
      currentProjectId: null,
      projectName: "My Project",
      isPublic: false,
      isMarketplace: false,
      projectDescription: "",
    }),

  saveHistory: () => {
    const { history, tree, selectedId } = get();
    set({
      history: [...history.slice(-49), { tree: clone(tree), selectedId }],
      future: [],
    });
  },

  undo: () => {
    const { history, tree, selectedId, future } = get();
    if (history.length === 0) return;

    const prev = history[history.length - 1];

    set({
      tree: prev.tree,
      selectedId: prev.selectedId,
      selectedIds: prev.selectedId ? [prev.selectedId] : [],
      history: history.slice(0, -1),
      future: [{ tree: clone(tree), selectedId }, ...future].slice(0, 50),
    });
  },

  redo: () => {
    const { future, history, tree, selectedId } = get();
    if (future.length === 0) return;

    const next = future[0];

    set({
      tree: next.tree,
      selectedId: next.selectedId,
      selectedIds: next.selectedId ? [next.selectedId] : [],
      future: future.slice(1),
      history: [...history, { tree: clone(tree), selectedId }],
    });
  },

  selectComponent: (id) =>
    set({
      selectedId: id || null,
      selectedIds: id ? [id] : [],
    }),

  moveLayer: (id, delta) => {
    const tree = clone(get().tree);
    const move = (node) => {
      const items = node.children || [];
      const from = items.findIndex(item => item.id === id);
      if (from < 0) return items.some(move);
      const to = from + delta;
      if (to < 0 || to >= items.length) return false;
      [items[from], items[to]] = [items[to], items[from]];
      return true;
    };
    if (move(tree)) {
      get().saveHistory();
      set({ tree });
    }
  },

  addComponent: (parentId, component) => {
    if (!component) return;
    get().saveHistory();

    const newTree = clone(get().tree);

    const added = (() => {
      const add = (node) => {
        if (!node) return false;
        if (node.id === parentId) {
          node.children = node.children || [];
          node.children.push(component);
          return true;
        }
        for (const child of node.children || []) {
          if (add(child)) return true;
        }
        return false;
      };
      return add(newTree);
    })();

    if (!added) {
      newTree.children = newTree.children || [];
      newTree.children.push(component);
    }

    set({
      tree: newTree,
      selectedId: component.id,
      selectedIds: [component.id],
    });
  },

  updateProps: (id, newProps) => {
    get().saveHistory();

    const newTree = clone(get().tree);

    const update = (node) => {
      if (!node) return;
      if (node.id === id) {
        node.props = { ...(node.props || {}), ...newProps };
      } else {
        (node.children || []).forEach(update);
      }
    };

    update(newTree);

    set({ tree: newTree });
  },

  updateComponentProp: (id, key, value) => {
    get().updateProps(id, { [key]: value });
  },

  updateStyle: (id, stylePatch) => {
    get().saveHistory();

    const newTree = clone(get().tree);

    const update = (node) => {
      if (!node) return;
      if (node.id === id) {
        const props = { ...(node.props || {}) };
        props.style = { ...(props.style || {}), ...stylePatch };
        // Remove empty values so stale styles don't linger.
        Object.keys(props.style).forEach((key) => {
          if (props.style[key] === "" || props.style[key] === undefined) {
            delete props.style[key];
          }
        });
        // Also mirror flat CSS props so panels reading them stay in sync.
        Object.assign(props, stylePatch);
        node.props = props;
      } else {
        (node.children || []).forEach(update);
      }
    };

    update(newTree);

    set({ tree: newTree });
  },

  deleteComponent: (id) => {
    if (!id || id === "root") return;
    get().saveHistory();

    const remove = (node) => {
      if (!node) return;
      node.children = (node.children || []).filter((c) => c.id !== id);
      node.children.forEach(remove);
    };

    const newTree = clone(get().tree);
    remove(newTree);

    const wasSelected = get().selectedId === id;
    set({
      tree: newTree,
      selectedId: wasSelected ? null : get().selectedId,
      selectedIds: wasSelected ? [] : get().selectedIds,
    });
  },

  duplicateComponent: (id) => {
    if (!id || id === "root") return;
    get().saveHistory();

    const newTree = clone(get().tree);
    let newSelectedId = null;

    const regenerateIds = (node) => {
      node.id = `${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      (node.children || []).forEach(regenerateIds);
    };

    const duplicate = (node) => {
      if (!node) return;
      (node.children || []).forEach((child, index) => {
        if (child.id === id) {
          const copy = clone(child);
          regenerateIds(copy);
          node.children.splice(index + 1, 0, copy);
          newSelectedId = copy.id;
        } else {
          duplicate(child);
        }
      });
    };

    duplicate(newTree);
    set({
      tree: newTree,
      selectedId: newSelectedId || get().selectedId,
      selectedIds: newSelectedId
        ? [newSelectedId]
        : get().selectedIds,
    });
  },
}));

export const componentLabels = {
  div: "Container",
  root: "Page",
  Button: "Button",
  button: "Button",
  Container: "Container",
  container: "Container",
  Sidebar: "Sidebar",
  sidebar: "Sidebar",
  Heading: "Heading",
  heading: "Heading",
  Text: "Text",
  text: "Text",
  Paragraph: "Paragraph",
  paragraph: "Paragraph",
  Input: "Input",
  input: "Input",
  Image: "Image",
  image: "Image",
  Link: "Link",
  link: "Link",
  List: "List",
  list: "List",
  Divider: "Divider",
  divider: "Divider",
  Video: "Video",
  video: "Video",
  Card: "Card",
  card: "Card",
};
