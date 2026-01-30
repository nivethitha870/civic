// Auth service for localStorage-based authentication
const AUTH_KEY = 'civic_auth';

export const authService = {
  login(email, password, role) {
    // Simple validation
    if (!email || !email.includes('@')) {
      throw new Error('Invalid email format');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    if (!role || !['user', 'admin'].includes(role)) {
      throw new Error('Please select a role');
    }

    // Mock login - in production, this would call an API
    const token = `mock_token_${Date.now()}`;
    const user = {
      email,
      role,
      token,
    };

    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  signup(email, password, role) {
    // Same validation as login
    if (!email || !email.includes('@')) {
      throw new Error('Invalid email format');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    if (!role || !['user', 'admin'].includes(role)) {
      throw new Error('Please select a role');
    }

    // Mock signup
    const token = `mock_token_${Date.now()}`;
    const user = {
      email,
      role,
      token,
    };

    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  logout() {
    localStorage.removeItem(AUTH_KEY);
  },

  getCurrentUser() {
    const stored = localStorage.getItem(AUTH_KEY);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!this.getCurrentUser();
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  },
};

