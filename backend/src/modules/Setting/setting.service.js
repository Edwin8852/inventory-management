const { Setting } = require('../../models');

const getSettings = async () => {
  let setting = await Setting.findOne();
  if (!setting) {
    setting = await Setting.create({}); // create default
  }
  return setting;
};

const updateSettings = async (data) => {
  let setting = await Setting.findOne();
  if (!setting) {
    setting = await Setting.create(data);
  } else {
    await setting.update(data);
  }
  return setting;
};

module.exports = {
  getSettings,
  updateSettings
};
