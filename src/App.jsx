import { useState } from 'react';
import { HfInference } from '@huggingface/inference';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError('');
    setImage(null);

    try {
      const apiKey = import.meta.env.VITE_HF_API_KEY;
      
      if (!apiKey) {
        throw new Error('Please add a valid Hugging Face API Key to your .env file.');
      }

      console.log('Generating image using official Hugging Face SDK...');
      const hf = new HfInference(apiKey);

      // The standard fetch to 'api-inference' currently fails due to endpoint routing deprecations.
      // The SDK natively handles dynamic routing to correct cluster providers!
      const blob = await hf.textToImage({
        model: 'stabilityai/stable-diffusion-xl-base-1.0',
        inputs: prompt,
      });

      console.log('Image successfully generated! Blob size in bytes:', blob.size);
      
      const objectURL = window.URL.createObjectURL(blob);
      setImage(objectURL);

    } catch (err) {
      console.error('Generation Error Caught:', err);
      setError(err.message || 'Something went wrong while generating the image.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      generateImage();
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Imagine.AI</h1>
        <p>Turn your imagination into stunning visuals instantly.</p>
      </header>

      <main className="input-section">
        <input
          type="text"
          className="prompt-input"
          placeholder="Describe what you want to see... (e.g. A cyberpunk cat)"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button 
          className="generate-btn" 
          onClick={generateImage}
          disabled={loading || !prompt.trim()}
        >
          {loading ? 'Generating...' : 'Generate Image'} 
        </button>
      </main>

      {error && <div className="error-message">{error}</div>}

      <div className="image-card">
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <div className="loading-text">Crafting your vision...</div>
          </div>
        ) : image ? (
          <img src={image} alt={prompt} className="generated-image" />
        ) : (
          <div className="empty-state">
            <p>Your generated masterpiece will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
