import BaseController from "../../common/base_classes/base-controller.js";
import path from "path";
import fs from "fs-extra";

class UploadController extends BaseController {
  constructor() {
    super(null);
  }

  store = async (req, res) => {
    if (!req.file) {
      throw this.error.badRequest("validation failed", {
        file: ["The file field is required."],
      });
    }

    const fileName = req.file.filename;
    const responseData = {
      "image-path": `/api/image/${fileName}`,
      imageUrl: `/images/${fileName}`,
      fileName,
    };

    return this.response.success(res, responseData, "file uploaded");
  };

  show = async (req, res) => {
    const { fileName } = req.params;
    const filePath = path.join(process.cwd(), "public", "images", fileName);

    if (!fs.existsSync(filePath)) {
      throw this.error.notFound("image not found");
    }

    return res.sendFile(filePath);
  };
}

export default new UploadController();
