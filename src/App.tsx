import BackgroundOrbs from './components/layout/BackgroundOrbs';
import Hero from './components/hero/Hero';
import ActiveRecallBox from './components/input/ActiveRecallBox';
import ReferenceHeader from './components/input/ReferenceHeader';
import ConversationFeed from './components/dashboard/ConversationFeed';
import './App.css';

function App() {
  return (
    <main className="relative h-screen flex flex-col bg-black overflow-hidden">
      <BackgroundOrbs />
      
      {/* Scrollable Container */}
      <div className="z-10 flex-1 flex flex-col overflow-hidden pt-12">
        <div className="w-full max-w-5xl mx-auto px-6">
          <Hero />
          <ReferenceHeader />
        </div>
        
        <ConversationFeed />
      </div>

      {/* Sticky Input Bar */}
      <ActiveRecallBox />
    </main>
  );
}

export default App;
