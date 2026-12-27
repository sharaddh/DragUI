import PropTypes from "prop-types";
import { Plus, Trash2 } from "lucide-react";

const PROP_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Boolean" },
  { value: "color", label: "Color" },
  { value: "select", label: "Select" },
  { value: "url", label: "URL" },
  { value: "image", label: "Image" },
];

const normalizeProp = (prop = {}) => ({
  name: prop.name || "",
  label: prop.label || "",
  type: PROP_TYPES.some((t) => t.value === prop.type) ? prop.type : "text",
  defaultValue:
    prop.defaultValue !== undefined
      ? prop.defaultValue
      : prop.default !== undefined
        ? prop.default
        : "",
  required: Boolean(prop.required),
  options: Array.isArray(prop.options) ? prop.options : [],
});

export default function PropertyBuilder({ propsData = [], setPropsData }) {
  const fields = propsData.map(normalizeProp);

  const addProp = () => {
    setPropsData([
      ...fields,
      {
        name: "",
        label: "",
        type: "text",
        defaultValue: "",
        required: false,
        options: [],
      },
    ]);
  };

  const updateProp = (index, field, value) => {
    setPropsData(fields.map((prop, i) => (i === index ? { ...prop, [field]: value } : prop)));
  };

  const removeProp = (index) => {
    setPropsData(fields.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white/90">Properties</h2>
          <p className="mt-0.5 text-xs text-white/35">Define the props consumers can pass.</p>
        </div>
        <button
          type="button"
          onClick={addProp}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Prop
        </button>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] px-4 py-6 text-center text-xs text-white/35">
          No custom props yet. Add one to make this component configurable.
        </div>
      ) : (
        <div className="space-y-3">
          {fields.map((prop, index) => (
            <div
              key={index}
              className="space-y-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={prop.name}
                  placeholder="Prop name"
                  onChange={(e) => updateProp(index, "name", e.target.value)}
                  className="w-full rounded-xl border border-white/[0.06] bg-[#070709] px-3 py-2 text-xs text-white placeholder-white/25 focus:border-purple-500/40 focus:outline-none"
                />
                <input
                  value={prop.label}
                  placeholder="Display label"
                  onChange={(e) => updateProp(index, "label", e.target.value)}
                  className="w-full rounded-xl border border-white/[0.06] bg-[#070709] px-3 py-2 text-xs text-white placeholder-white/25 focus:border-purple-500/40 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={prop.type}
                  onChange={(e) => updateProp(index, "type", e.target.value)}
                  className="w-full rounded-xl border border-white/[0.06] bg-[#070709] px-3 py-2 text-xs text-white focus:border-purple-500/40 focus:outline-none"
                >
                  {PROP_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <input
                  value={prop.defaultValue ?? ""}
                  placeholder="Default value"
                  onChange={(e) => updateProp(index, "defaultValue", e.target.value)}
                  className="w-full rounded-xl border border-white/[0.06] bg-[#070709] px-3 py-2 text-xs text-white placeholder-white/25 focus:border-purple-500/40 focus:outline-none"
                />
              </div>

              {prop.type === "select" && (
                <input
                  value={prop.options.join(", ")}
                  placeholder="Options (comma separated)"
                  onChange={(e) =>
                    updateProp(
                      index,
                      "options",
                      e.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.06] bg-[#070709] px-3 py-2 text-xs text-white placeholder-white/25 focus:border-purple-500/40 focus:outline-none"
                />
              )}

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-white/50">
                  <input
                    type="checkbox"
                    checked={prop.required}
                    onChange={(e) => updateProp(index, "required", e.target.checked)}
                    className="accent-purple-500"
                  />
                  Required
                </label>
                <button
                  type="button"
                  onClick={() => removeProp(index)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-red-400/70 transition hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

PropertyBuilder.propTypes = {
  propsData: PropTypes.array,
  setPropsData: PropTypes.func,
};
