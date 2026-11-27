/**
 * DESIGN PATTERN 1: REPOSITORY PATTERN
 * Abstracts data persistence and querying away from controllers.
 */
class UserRepository {
  constructor() {
    this.users = [];
  }

  findByEmail(email) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findById(id) {
    return this.users.find(u => u.id === Number(id));
  }

  findAll() {
    return [...this.users];
  }

  // Supports SSCB-10: Search tutors by skill keyword
  searchBySkill(keyword) {
    if (!keyword) return this.findAll();
    const term = keyword.toLowerCase();
    return this.users.filter(
      u => Array.isArray(u.skills) && u.skills.some(skill => skill.toLowerCase().includes(term))
    );
  }

  create(userData) {
    const isVerified = userData.email.toLowerCase().endsWith('.edu');
    const newUser = {
      id: this.users.length + 1,
      name: userData.name || 'Student User',
      email: userData.email,
      verified: isVerified,
      verifiedBadge: isVerified ? 'Verified College Peer' : null,
      bio: userData.bio || '',
      skills: Array.isArray(userData.skills) ? userData.skills : [],
      hourlyRate: Number(userData.hourlyRate) || 0,
      openToSkillSwap: Boolean(userData.openToSkillSwap),
      createdAt: new Date()
    };
    this.users.push(newUser);
    return newUser;
  }

  update(id, updates) {
    const user = this.findById(id);
    if (!user) return null;
    Object.assign(user, updates);
    return user;
  }

  clear() {
    this.users = [];
  }
}

module.exports = new UserRepository();