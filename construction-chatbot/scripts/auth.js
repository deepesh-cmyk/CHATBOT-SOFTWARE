// Authentication management
const authManager = {
    currentUser: null,
    
    init() {
        this.currentUser = utils.loadFromStorage('currentUser');
        console.log('AuthManager initialized. User:', this.currentUser);
    },
    
    isAuthenticated() {
        return this.currentUser !== null;
    },
    
    login(name, email, password) {
        const user = { 
            id: utils.generateId(), 
            name: name,
            email: email, 
            createdAt: new Date().toISOString(),
            projects: []
        };
        utils.saveToStorage('currentUser', user);
        this.currentUser = user;
        console.log('User logged in:', user);
        return user;
    },
    
    logout() {
        utils.removeFromStorage('currentUser');
        this.currentUser = null;
        console.log('User logged out');
    },
    
    getCurrentUser() {
        return this.currentUser;
    },
    
    addUserProject(project) {
        if (!this.currentUser) return { success: false, error: 'Not authenticated' };
        if (!this.currentUser.projects) this.currentUser.projects = [];
        this.currentUser.projects.push(project);
        utils.saveToStorage('currentUser', this.currentUser);
        return { success: true, projectId: project.id };
    },
    
    getUserProjects() {
        return this.currentUser ? (this.currentUser.projects || []) : [];
    }
};

// Initialize auth manager when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => authManager.init());
} else {
    authManager.init();
}