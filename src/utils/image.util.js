import multer from "multer";
import path from "path";
import fs from "fs-extra";
import BaseError from "../common/base_classes/base-error.js";

const imageDir = path.join(process.cwd(), "public", "images");
const tempDir = path.join(process.cwd(), "public", "temp");

fs.ensureDirSync(imageDir);
fs.ensureDirSync(tempDir);

const imageMimeTypes = /jpeg|jpg|png|gif|svg/;

const imageFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeType = file.mimetype;
  if (imageMimeTypes.test(mimeType) || imageMimeTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(
      BaseError.unprocessable(
        `Invalid file type. Only JPEG, JPG, PNG, GIF, and SVG files are allowed.`,
      ),
      false,
    );
  }
};

const imageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, imageDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + ext);
  },
});

const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// File upload for Excel/CSV data import
const excelMimeTypes = /xlsx|xls|csv|sheet|excel|comma-separated-values/;

const excelFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
  if (["xlsx", "xls", "csv"].includes(ext)) {
    cb(null, true);
  } else {
    cb(
      BaseError.unprocessable(
        "Invalid file format. Only XLSX, XLS, and CSV files are allowed.",
      ),
      false,
    );
  }
};

const excelStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, tempDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const uploadExcel = multer({
  storage: excelStorage,
  fileFilter: excelFileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
});

export default uploadImage;
export { uploadImage, uploadExcel };
