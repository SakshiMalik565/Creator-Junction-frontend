import { useState } from "react";
import Layout from "../components/layout";
import { createAsset } from "../api/assetApi";
import { successToast, errorToast } from "../utils/toast";
import Button from "../components/button";

const CreateAsset = () => {

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [visibility, setVisibility] = useState("public");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  /* =========================
     HANDLE FILE SELECT
  ========================= */

  const handleFileChange = (selectedFile) => {
    if (!selectedFile) return;

    if (
      !selectedFile.type.startsWith("image/") &&
      !selectedFile.type.startsWith("video/")
    ) {
      errorToast("Only image or video files allowed");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  /* =========================
     HANDLE DROP
  ========================= */

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    handleFileChange(droppedFile);
  };

  /* =========================
     HANDLE SUBMIT
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return; // prevent re-click

    if (!file) {
      errorToast("Please select a file");
      return;
    }

    setLoading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("visibility", visibility);
    formData.append("file", file);

    // Simulated progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + 10;
      });
    }, 200);

    try {
      console.log("formadata",formData)
      await createAsset(formData);

      setProgress(100);

      successToast("Asset uploaded successfully!");

      // Reset
      setTitle("");
      setDescription("");
      setFile(null);
      setPreview(null);
      setVisibility("public");

    } catch (error) {
      errorToast(error.response?.data?.message);
    } finally {
      clearInterval(interval);

      setTimeout(() => {
        setLoading(false);
        setProgress(0);
      }, 500);
    }
  };

  return (
    <>

      {/* 🔥 LOADING OVERLAY */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-[90%] max-w-md text-center">
            
            <p className="text-lg font-semibold mb-4">
              Uploading Asset...
            </p>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-sm text-gray-500 mt-2">
              {progress}%
            </p>

          </div>
        </div>
      )}

      {/* MAIN FORM */}
      <div className="form-shell">
        <div className="surface-card p-8">

          <div className="section-hero">
            <div>
              <h2 className="section-title">Upload New Asset</h2>
              <p className="section-sub">
                Add a title, describe it, and decide who can see it.
              </p>
            </div>
            <span className="pill">Creator tools</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`space-y-6 ${loading ? "pointer-events-none opacity-60" : ""}`}
          >

          {/* Title */}
            <div>
              <label className="input-label">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="input-field"
              />
            </div>

          {/* Description */}
            <div>
              <label className="input-label">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
                className="input-field"
              />
            </div>

          {/* Visibility */}
            <div className="flex flex-wrap items-center gap-4">
              <label className="input-label">Visibility</label>

              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="input-field max-w-[220px]"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

          {/* Drag & Drop */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="dropzone"
            >
              <p className="text-slate-600">
                Drag & drop an image or video here
              </p>

              <p className="text-sm text-slate-400 mt-2">
                or
              </p>

              <label className="text-link cursor-pointer">
                Browse Files
                <input
                  type="file"
                  accept="image/*,video/*"
                  hidden
                  onChange={(e) => handleFileChange(e.target.files[0])}
                />
              </label>
            </div>

          {/* Preview */}
            {preview && (
              <div className="mt-4">
                <p className="input-label">Preview</p>

                {file.type.startsWith("image/") ? (
                  <img
                    src={preview}
                    alt="preview"
                    className="rounded-2xl max-h-60 object-contain border border-slate-200"
                  />
                ) : (
                  <video
                    src={preview}
                    controls
                    className="rounded-2xl max-h-60 border border-slate-200"
                  />
                )}

                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                  }}
                  className="text-link text-sm mt-2"
                >
                  Remove File
                </button>
              </div>
            )}

          {/* Submit */}
            <Button type="submit" loading={loading}>
              Upload Asset
            </Button>

          </form>
        </div>
      </div>
    </>
  );
};

export default CreateAsset;