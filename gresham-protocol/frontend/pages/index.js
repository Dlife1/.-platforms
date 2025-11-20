export default function HomePage() {
  return (
    <main
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#0D0F1A',
        color: 'white',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <h1 tabIndex={0} style={{ fontSize: '3rem', fontWeight: 'bold' }}>
        Welcome to the Gresham Protocol
      </h1>
    </main>
  );
}
