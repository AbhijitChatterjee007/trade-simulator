// Global error handler for unhandled errors and promise rejections

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Prevent the default behavior (console error)
  event.preventDefault();
  
  // You could also show a user-friendly error message here
  console.warn('An error occurred in the background. The application should continue to work normally.');
});

// Handle other unhandled errors
window.addEventListener('error', (event) => {
  console.error('Unhandled error:', event.error);
  
  // Prevent the default behavior if needed
  // event.preventDefault();
});

export {}; // Make this a module
