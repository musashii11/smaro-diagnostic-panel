import heic2any from "heic2any";

export const convertPngToJpg = (pngFile: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d")!;
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((blob) => {
            resolve(blob as Blob);
          }, "image/jpeg");
        };
      };
      reader.readAsDataURL(pngFile);
    });
  };

  export const convertHeicToJpg = async (heicFile: File): Promise<Blob | null> => {
    try {
      const jpgBlob = await heic2any({
        blob: heicFile,
        toType: "image/jpeg",
      });
      return jpgBlob as Blob;
    } catch (error) {
      console.error("Error converting HEIC to JPG:", error);
      return null;
    }
  };