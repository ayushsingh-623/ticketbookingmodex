// Temporary test file to verify React is working
function TestApp() {
  return (
    <div style={{ padding: '2rem', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: '#333' }}>React is Working!</h1>
      <p>If you see this, React is rendering correctly.</p>
      <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', marginTop: '1rem' }}>
        <h2>Next Steps:</h2>
        <ol>
          <li>Check browser console (F12) for errors</li>
          <li>Verify backend is running on port 4000</li>
          <li>Check network tab for API calls</li>
        </ol>
      </div>
    </div>
  );
}

export default TestApp;

