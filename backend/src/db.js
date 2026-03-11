// Simple JSON file-based database
const fs = require('fs').promises;
const path = require('path');

const DB_DIR = path.join(__dirname, '../data');
const USERS_DB = path.join(DB_DIR, 'users.json');
const APPLICATIONS_DB = path.join(DB_DIR, 'applications.json');

class JsonDatabase {
  constructor() {
    this.initializeDatabase();
  }

  async initializeDatabase() {
    try {
      // Create data directory if it doesn't exist
      await fs.mkdir(DB_DIR, { recursive: true });
      
      // Initialize users file if it doesn't exist
      try {
        await fs.access(USERS_DB);
      } catch {
        const initialUsers = [
          {
            id: 'admin-001',
            email: 'admin@fourierschool.com',
            password: '$2a$12$LH8QG8Z9qJpKd5X.vOQbTe8QvH1wHfA4xQzJzVK5YgKjH8O.6d7T2', // Admin123!
            firstName: 'System',
            lastName: 'Administrator',
            role: 'SUPER_ADMIN',
            isActive: true,
            isVerified: true,
            createdAt: new Date().toISOString()
          }
        ];
        await fs.writeFile(USERS_DB, JSON.stringify(initialUsers, null, 2));
      }
      
      // Initialize applications file if it doesn't exist
      try {
        await fs.access(APPLICATIONS_DB);
      } catch {
        await fs.writeFile(APPLICATIONS_DB, JSON.stringify([], null, 2));
      }
      
      console.log('✅ JSON Database initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization error:', error);
    }
  }

  // Users methods
  async getAllUsers() {
    try {
      const data = await fs.readFile(USERS_DB, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading users:', error);
      return [];
    }
  }

  async getUserByEmail(email) {
    const users = await this.getAllUsers();
    return users.find(u => u.email === email);
  }

  async getUserById(id) {
    const users = await this.getAllUsers();
    return users.find(u => u.id === id);
  }

  async createUser(userData) {
    try {
      const users = await this.getAllUsers();
      users.push(userData);
      await fs.writeFile(USERS_DB, JSON.stringify(users, null, 2));
      return userData;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async updateUser(id, updates) {
    try {
      const users = await this.getAllUsers();
      const index = users.findIndex(u => u.id === id);
      if (index === -1) return null;
      
      users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
      await fs.writeFile(USERS_DB, JSON.stringify(users, null, 2));
      return users[index];
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Applications methods
  async getAllApplications() {
    try {
      const data = await fs.readFile(APPLICATIONS_DB, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading applications:', error);
      return [];
    }
  }

  async getApplicationById(id) {
    const applications = await this.getAllApplications();
    return applications.find(app => app.id === id);
  }

  async getApplicationByEmail(email) {
    const applications = await this.getAllApplications();
    return applications.find(app => app.email === email);
  }

  async getApplicationsByStatus(status) {
    const applications = await this.getAllApplications();
    return applications.filter(app => app.status === status);
  }

  async createApplication(applicationData) {
    try {
      const applications = await this.getAllApplications();
      applications.push(applicationData);
      await fs.writeFile(APPLICATIONS_DB, JSON.stringify(applications, null, 2));
      console.log(`💾 Application saved to file: ${applicationData.applicationNumber}`);
      return applicationData;
    } catch (error) {
      console.error('Error creating application:', error);
      throw error;
    }
  }

  async updateApplication(id, updates) {
    try {
      const applications = await this.getAllApplications();
      const index = applications.findIndex(app => app.id === id);
      if (index === -1) return null;
      
      applications[index] = { ...applications[index], ...updates, updatedAt: new Date().toISOString() };
      await fs.writeFile(APPLICATIONS_DB, JSON.stringify(applications, null, 2));
      return applications[index];
    } catch (error) {
      console.error('Error updating application:', error);
      throw error;
    }
  }

  async deleteApplication(id) {
    try {
      const applications = await this.getAllApplications();
      const filtered = applications.filter(app => app.id !== id);
      await fs.writeFile(APPLICATIONS_DB, JSON.stringify(filtered, null, 2));
      return true;
    } catch (error) {
      console.error('Error deleting application:', error);
      throw error;
    }
  }

  // Counter for application numbers
  async getNextApplicationNumber() {
    const applications = await this.getAllApplications();
    const year = new Date().getFullYear();
    const thisYearApps = applications.filter(app => 
      app.applicationNumber && app.applicationNumber.startsWith(`FIS${year}`)
    );
    return thisYearApps.length + 1;
  }
}

module.exports = new JsonDatabase();