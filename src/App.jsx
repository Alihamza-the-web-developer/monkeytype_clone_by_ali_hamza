import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Sample word lists for different modes
const wordLists = {
  english: [
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'I', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 
    'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
    'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
    'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
    'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us'
  ],
  numbers: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
  symbols: ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '=', '+', '[', ']', '{', '}', '|', '\\', ';', ':', '"', "'", ',', '.', '<', '>', '/', '?']
};

function App() {
  const [currentPage, setCurrentPage] = useState('home'); // home, about, records
  const [words, setWords] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [typedWords, setTypedWords] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isTestActive, setIsTestActive] = useState(false);
  const [testTime, setTestTime] = useState(30);
  const [timeLeft, setTimeLeft] = useState(testTime);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [testMode, setTestMode] = useState('english');
  const [isTestComplete, setIsTestComplete] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [wordCount, setWordCount] = useState(25);
  const [customWords, setCustomWords] = useState('');
  const [useCustomWords, setUseCustomWords] = useState(false);
  const [records, setRecords] = useState([]);
  const inputRef = useRef(null);

  // Load records from localStorage on component mount
  useEffect(() => {
    const savedRecords = localStorage.getItem('monkeytype-records');
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    }
  }, []);

  // Save records to localStorage whenever records change
  useEffect(() => {
    localStorage.setItem('monkeytype-records', JSON.stringify(records));
  }, [records]);

  // Generate random words for the test
  const generateWords = (mode, count) => {
    if (useCustomWords && customWords.trim()) {
      const customWordArray = customWords.split(/\s+/).filter(word => word.trim());
      if (customWordArray.length > 0) {
        const shuffled = [...customWordArray].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
      }
    }
    
    const wordList = wordLists[mode];
    const shuffled = [...wordList].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  };

  // Start a new test
  const startTest = () => {
    const newWords = generateWords(testMode, wordCount);
    setWords(newWords);
    setCurrentWordIndex(0);
    setTypedWords([]);
    setCurrentInput('');
    setErrors(0);
    setWpm(0);
    setAccuracy(100);
    setIsTestActive(true);
    setIsTestComplete(false);
    setTimeLeft(testTime);
    setStartTime(Date.now());
    inputRef.current?.focus();
  };

  // Handle input changes

  // iss test active \\ is testComplete return; 

  // 
  const handleInputChange = (e) => {
    if (!isTestActive || isTestComplete) return;

    const value = e.target.value;
    setCurrentInput(value);

    // Check if word is complete
    if (value.endsWith(' ')) {
      const typedWord = value.trim();
      const currentWord = words[currentWordIndex];
      
      // Check for errors
      const isCorrect = typedWord === currentWord;
      if (!isCorrect) {
        setErrors(prev => prev + 1);
      }

      setTypedWords(prev => [...prev, { word: typedWord, correct: isCorrect }]);
      setCurrentWordIndex(prev => prev + 1);
      setCurrentInput('');

      // Check if test is complete
      if (currentWordIndex + 1 >= words.length) {
        completeTest();
      }
    }
  };

  // Complete the test
  const completeTest = () => {
    setIsTestActive(false);
    setIsTestComplete(true);
    
    const totalWords = typedWords.length;
    const correctWords = typedWords.filter(tw => tw.correct).length;
    const timeElapsed = (Date.now() - startTime) / 1000 / 60; // in minutes
    
    const calculatedWpm = Math.round(totalWords / timeElapsed);
    const calculatedAccuracy = Math.round((correctWords / totalWords) * 100);
    
    setWpm(calculatedWpm);
    setAccuracy(calculatedAccuracy);

    // Save record
    const newRecord = {
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      wpm: calculatedWpm,
      accuracy: calculatedAccuracy,
      errors: errors,
      wordsTyped: totalWords,
      testMode: testMode,
      wordCount: wordCount,
      timeLimit: testTime
    };

    setRecords(prev => [newRecord, ...prev].slice(0, 50)); // Keep last 50 records
  };

  // Timer effect
  useEffect(() => {
    let timer;
    if (isTestActive && timeLeft > 0) {
      timer = setTimeout(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            completeTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [isTestActive, timeLeft]);

  // Auto-focus input when test starts
  useEffect(() => {
    if (isTestActive) {
      inputRef.current?.focus();
    }
  }, [isTestActive]);

  // Clear all records
  const clearRecords = () => {
    if (window.confirm('Are you sure you want to clear all records?')) {
      setRecords([]);
      localStorage.removeItem('monkeytype-records');
    }
  };

  // Render About page
  const renderAboutPage = () => (
    <div className="about-page">
      <h2>About MonkeyType Clone</h2>
      <div className="about-content">
        <div className="creator-info">
          <h3>Creator Information</h3>
          <p><strong>Name:</strong> Ali Hamza</p>
          <p><strong>Location:</strong> Pakistan</p>
          <p><strong>Grade:</strong> 8th Class</p>
          <p><strong>School:</strong> OPK</p>
        </div>
        
        <div className="project-info">
          <h3>About This Project</h3>
          <p>This is a MonkeyType clone built with React and Vite. It's designed to help users improve their typing speed and accuracy through various test modes and configurations.</p>
          
          <h4>Features:</h4>
          <ul>
            <li>Multiple test modes (English, Numbers, Symbols)</li>
            <li>Customizable word counts (10, 15, 25, 50, 100)</li>
            <li>Custom words input</li>
            <li>Time-based tests (15s, 30s, 1m, 2m)</li>
            <li>Real-time statistics</li>
            <li>Record keeping and statistics</li>
            <li>Responsive design</li>
          </ul>
          
          <h4>Technologies Used:</h4>
          <ul>
            <li>React 18</li>
            <li>Vite</li>
            <li>CSS3</li>
            <li>JavaScript ES6+</li>
          </ul>
        </div>
        
        <div className="contact-info">
          <h3>Contact</h3>
          <p>This project was created as a learning exercise and to demonstrate web development skills.</p>
        </div>
      </div>
      
      <button onClick={() => setCurrentPage('home')} className="back-button">
        Back to Home
        </button>
    </div>
  );

  // Render Records page
  const renderRecordsPage = () => (
    <div className="records-page">
      <h2>Your Typing Records</h2>
      
      {records.length === 0 ? (
        <div className="no-records">
          <p>No records yet. Complete some typing tests to see your statistics here!</p>
        </div>
      ) : (
        <>
          <div className="records-summary">
            <div className="summary-item">
              <span className="summary-label">Total Tests</span>
              <span className="summary-value">{records.length}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Best WPM</span>
              <span className="summary-value">{Math.max(...records.map(r => r.wpm))}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Best Accuracy</span>
              <span className="summary-value">{Math.max(...records.map(r => r.accuracy))}%</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Average WPM</span>
              <span className="summary-value">{Math.round(records.reduce((sum, r) => sum + r.wpm, 0) / records.length)}</span>
            </div>
          </div>
          
          <div className="records-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>WPM</th>
                  <th>Accuracy</th>
                  <th>Errors</th>
                  <th>Mode</th>
                  <th>Words</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{record.time}</td>
                    <td className={record.wpm >= 60 ? 'high-wpm' : ''}>{record.wpm}</td>
                    <td className={record.accuracy >= 95 ? 'high-accuracy' : ''}>{record.accuracy}%</td>
                    <td>{record.errors}</td>
                    <td>{record.testMode}</td>
                    <td>{record.wordCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
      </div>
          
          <button onClick={clearRecords} className="clear-records-button">
            Clear All Records
          </button>
        </>
      )}
      
      <button onClick={() => setCurrentPage('home')} className="back-button">
        Back to Home
      </button>
    </div>
  );

  // Render Home page (typing test)
  const renderHomePage = () => (
    <main className="main-content">
      {!isTestActive && !isTestComplete && (
        <div className="welcome-screen">
          <h2>Welcome to MonkeyType Clone</h2>
          <p>Test your typing speed and accuracy!</p>
          
          <div className="test-settings">
            <div className="setting-group">
              <label>Test Mode:</label>
              <select 
                value={testMode} 
                onChange={(e) => setTestMode(e.target.value)}
                disabled={isTestActive}
              >
                <option value="english">English</option>
                <option value="numbers">Numbers</option>
                <option value="symbols">Symbols</option>
              </select>
            </div>
            
            <div className="setting-group">
              <label>Word Count:</label>
              <select 
                value={wordCount} 
                onChange={(e) => setWordCount(parseInt(e.target.value))}
                disabled={isTestActive}
              >
                <option value={10}>10 words</option>
                <option value={15}>15 words</option>
                <option value={25}>25 words</option>
                <option value={50}>50 words</option>
                <option value={100}>100 words</option>
              </select>
            </div>
            
            <div className="setting-group">
              <label>Time Limit:</label>
              <select 
                value={testTime} 
                onChange={(e) => setTestTime(parseInt(e.target.value))}
                disabled={isTestActive}
              >
                <option value={15}>15s</option>
                <option value={30}>30s</option>
                <option value={60}>1m</option>
                <option value={120}>2m</option>
              </select>
            </div>
            
            <div className="setting-group custom-words">
              <label>
                <input 
                  type="checkbox" 
                  checked={useCustomWords}
                  onChange={(e) => setUseCustomWords(e.target.checked)}
                  disabled={isTestActive}
                />
                Use Custom Words
              </label>
              {useCustomWords && (
                <textarea
                  value={customWords}
                  onChange={(e) => setCustomWords(e.target.value)}
                  placeholder="Enter your custom words separated by spaces..."
                  disabled={isTestActive}
                  rows={3}
                />
              )}
            </div>
          </div>
          
          <button onClick={startTest} className="start-button">
            Start Typing Test
          </button>
        </div>
      )}

      {isTestActive && (
        <div className="typing-test">
          <div className="stats-bar">
            <span>Time: {timeLeft}s</span>
            <span>WPM: {wpm}</span>
            <span>Accuracy: {accuracy}%</span>
            <span>Errors: {errors}</span>
            <span>Progress: {currentWordIndex}/{words.length}</span>
          </div>
          
          <div className="words-display">
            {words.map((word, index) => {
              const isCurrent = index === currentWordIndex;
              const isTyped = index < currentWordIndex;
              const typedWord = typedWords[index];
              
              return (
                <span
                  key={index}
                  className={`word ${
                    isCurrent ? 'current' : 
                    isTyped ? (typedWord?.correct ? 'correct' : 'incorrect') : ''
                  }`}
                >
                  {word}
                </span>
              );
            })}
          </div>
          
          <input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={handleInputChange}
            className="typing-input"
            placeholder="Start typing..."
            autoFocus
          />
        </div>
      )}

      {isTestComplete && (
        <div className="results">
          <h2>Test Complete!</h2>
          <div className="results-grid">
            <div className="result-item">
              <span className="result-label">WPM</span>
              <span className="result-value">{wpm}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Accuracy</span>
              <span className="result-value">{accuracy}%</span>
            </div>
            <div className="result-item">
              <span className="result-label">Errors</span>
              <span className="result-value">{errors}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Words Typed</span>
              <span className="result-value">{typedWords.length}</span>
            </div>
          </div>
          <div className="result-buttons">
            <button onClick={startTest} className="restart-button">
              Try Again
            </button>
            <button onClick={() => setCurrentPage('records')} className="view-records-button">
              View Records
            </button>
          </div>
        </div>
      )}
    </main>
  );

  return (
    <div className="App">
      <header className="header">
        <h1>MonkeyType Clone</h1>
        <nav className="navigation">
          <button 
            onClick={() => setCurrentPage('home')}
            className={currentPage === 'home' ? 'active' : ''}
          >
            Home
          </button>
          <button 
            onClick={() => setCurrentPage('records')}
            className={currentPage === 'records' ? 'active' : ''}
          >
            Records
          </button>
          <button 
            onClick={() => setCurrentPage('about')}
            className={currentPage === 'about' ? 'active' : ''}
          >
            About
          </button>
        </nav>
      </header>

      {currentPage === 'home' && renderHomePage()}
      {currentPage === 'about' && renderAboutPage()}
      {currentPage === 'records' && renderRecordsPage()}
    </div>
  );
}

export default App;
