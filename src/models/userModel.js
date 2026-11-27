const userRepository = require('../repositories/userRepository');

class UserModel {
  static findByEmail(email) {
    return userRepository.findByEmail(email);
  }

  static findById(id) {
    return userRepository.findById(id);
  }

  static searchBySkill(keyword) {
    return userRepository.searchBySkill(keyword);
  }

  static create(userData) {
    return userRepository.create(userData);
  }

  static updateProfile(id, profileData) {
    return userRepository.update(id, profileData);
  }

  static clear() {
    return userRepository.clear();
  }
}

module.exports = UserModel;