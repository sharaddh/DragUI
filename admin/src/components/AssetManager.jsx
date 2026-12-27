import { ImagePlus, Images, Copy } from "lucide-react";
import { uploadFile } from "../api/uploadApi";
import toast from "react-hot-toast";
import PropTypes from "prop-types";

export default function AssetManager({ assets = [], setAssets }) {
  
  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    e.target.value = "";
    if (file.size > 8 * 1024 * 1024) return toast.error("Choose an image under 8 MB.");
    if (assets.some(asset => asset.name === file.name)) return toast.error("An asset with this name already exists.");
    const toastId = toast.loading("Uploading to server...");
    try {
      const result = await uploadFile(file);
      
      if (!result || !result.url) {
        throw new Error("Backend did not return a valid URL");
      }

      setAssets([...assets, { name: file.name, url: result.url, type: file.type }]);
      toast.success("Asset uploaded successfully!", { id: toastId });
    } catch (error) {
      toast.error(error.response?.data?.message || "Image upload failed. Try again.", { id: toastId });
    }
  };

  const copyToClipboard = async (filename) => {
    try {
      await navigator.clipboard.writeText(`./${filename}`);
      toast.success("Asset path copied");
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  return (
    <div className="font-sans">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-semibold text-white/90 flex items-center gap-2">
          <Images className="w-4 h-4 text-blue-400" />
          Assets
        </h2>
      </div>

      <label className="group relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-white/[0.1] rounded-xl hover:border-purple-500/50 hover:bg-purple-500/5 transition-all cursor-pointer overflow-hidden mb-4">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <ImagePlus className="w-6 h-6 text-white/40 group-hover:text-purple-400 transition-colors mb-2" />
          <p className="text-xs text-white/50 group-hover:text-white/80">
            <span className="font-semibold">Click to upload</span>
          </p>
        </div>
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="hidden" onChange={upload} />
      </label>

      {assets.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {assets.map((asset) => (
            <div key={asset.url} className="group cursor-pointer relative border border-white/[0.05] bg-[#050505] rounded-xl p-2 overflow-hidden hover:border-white/[0.1] transition-colors">
              <div className="w-full h-20 bg-white/[0.02] rounded-lg mb-2 overflow-hidden flex items-center justify-center">
                <img src={asset.url} alt={asset.name} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="flex items-center justify-between px-1">
                <p className="text-[10px] text-white/50 truncate font-mono">{asset.name}</p>
                <button aria-label={"Copy path for "+asset.name} onClick={() => copyToClipboard(asset.name)}><Copy size={15}/></button>
              </div>
              <button className="mt-2 text-xs text-rose-300" onClick={() => setAssets(assets.filter(a => a.url !== asset.url))}>Remove from component</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

AssetManager.propTypes = {
  assets: PropTypes.array,
  setAssets: PropTypes.func.isRequired,
};