// Simple WebSocket test utility
export function testWebSocketConnection(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const testUrl = `ws://${window.location.host}/ws?user_id=test-user`;
      console.log('Testing WebSocket connection to:', testUrl);
      
      const testWs = new WebSocket(testUrl);
      
      const timeout = setTimeout(() => {
        console.log('WebSocket test timeout');
        testWs.close();
        resolve(false);
      }, 5000);
      
      testWs.onopen = () => {
        console.log('WebSocket test: Connection successful');
        clearTimeout(timeout);
        testWs.close();
        resolve(true);
      };
      
      testWs.onerror = (error) => {
        console.error('WebSocket test: Connection failed', error);
        clearTimeout(timeout);
        resolve(false);
      };
      
      testWs.onclose = (event) => {
        console.log('WebSocket test: Connection closed', event.code, event.reason);
      };
      
    } catch (error) {
      console.error('WebSocket test: Exception during creation', error);
      resolve(false);
    }
  });
}

// Run test when this module is imported in development
if (process.env.NODE_ENV === 'development') {
  // Run test after a short delay
  setTimeout(() => {
    testWebSocketConnection().then(success => {
      console.log('WebSocket connectivity test result:', success ? 'PASS' : 'FAIL');
    });
  }, 2000);
}
