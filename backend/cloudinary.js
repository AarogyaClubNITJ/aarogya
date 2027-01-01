const { v2: cloudinary } = require('cloudinary');

const config = {
  secure: true,
};

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  config.cloud_name = process.env.CLOUDINARY_CLOUD_NAME.trim();
  config.api_key = process.env.CLOUDINARY_API_KEY.trim();
  config.api_secret = process.env.CLOUDINARY_API_SECRET.trim();
}

cloudinary.config(config);

module.exports = cloudinary;
