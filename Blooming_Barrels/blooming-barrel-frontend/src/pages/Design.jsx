import React, { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navigation/Navbar';
import { useNavigate } from 'react-router-dom';
import { getStoredUser, getStoredToken, clearAuth } from '../utils/jwt';
import { FaDownload, FaUpload, FaImage, FaSpinner, FaLightbulb, FaTimes } from 'react-icons/fa';
import { getDesignTemplates, uploadGardenPhoto, getAiTemplateSuggestions } from '../utils/api';
import './Design.css';

export default function Design() {
  // ...existing code...
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [uploadPreview, setUploadPreview] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [aiNotes, setAiNotes] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const aiSectionRef = useRef(null);
  const navigate = useNavigate();

  // Check authentication on mount
  useEffect(() => {
    const storedUser = getStoredUser();
    const storedToken = getStoredToken();
    if (storedUser && storedToken) {
      setUser(storedUser);
      setIsLoggedIn(true);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // Load design templates
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoadingTemplates(true);
        const res = await getDesignTemplates();
        if (res.success) {
          const mapped = (res.templates || []).map((t) => ({
            id: t.id,
            title: t.title,
            description: t.description || 'No description available',
            style: t.style || 'Modern',
            sunlight: t.sunlight || 'Full Sun',
            size: t.size_label || 'Medium',
            budget: t.budget_label || '$$',
            img: t.cover_image || '/images/hero-banner.png',
            pdf: t.diy_pdf || '',
          }));
          setTemplates(mapped);
        }
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setLoadingTemplates(false);
      }
    };

    loadTemplates();
  }, []);

  const [templates, setTemplates] = useState([]);
  const [modalTemplate, setModalTemplate] = useState(null);

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    setIsLoggedIn(false);
    navigate('/login');
  };

  const getSuggestions = async () => {
    if (!uploadFile) return;
    
    try {
      setLoadingSuggest(true);
      console.log('Starting upload process...');
      
      // Create FormData and append the file and notes
      const formData = new FormData();
      formData.append('image', uploadFile);
      if (aiNotes) {
        formData.append('notes', aiNotes);
      }
      
      console.log('FormData created, file size:', uploadFile.size, 'bytes');
      
      // Upload the image
      console.log('Uploading image to server...');
      const uploadResponse = await uploadGardenPhoto(formData);
      console.log('Upload response:', uploadResponse);
      
      if (uploadResponse && uploadResponse.success) {
        setUploadedUrl(uploadResponse.upload?.image || '');
        
        console.log('Getting AI suggestions...');
        // Get AI suggestions using the upload ID
        const suggestionsResponse = await getAiTemplateSuggestions(
          aiNotes,
          uploadResponse.upload?.id?.toString() || ''
        );
        
        console.log('Suggestions response:', suggestionsResponse);
        
        if (suggestionsResponse && suggestionsResponse.success) {
          setSuggestions(suggestionsResponse.templates || []);
        } else {
          const errorMsg = suggestionsResponse?.error || 'Failed to get suggestions from server';
          console.error('Error in suggestions response:', errorMsg);
          alert('Failed to get design suggestions: ' + errorMsg);
        }
      } else {
        const errorMsg = uploadResponse?.error || 'Failed to upload image';
        console.error('Upload failed:', errorMsg);
        alert('Error: ' + errorMsg);
      }
    } catch (error) {
      console.error('Error in getSuggestions:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      
      let userMessage = 'An error occurred while processing your request.';
      if (error.message.includes('NetworkError')) {
        userMessage = 'Unable to connect to the server. Please check your internet connection.';
      } else if (error.message.includes('Failed to fetch')) {
        userMessage = 'Could not reach the server. Please try again later.';
      } else if (error.message) {
        userMessage = error.message;
      }
      
      alert(userMessage);
    } finally {
      setLoadingSuggest(false);
    }
  };

  const openDetails = (tpl) => {
    setModalTemplate(tpl);
  };

  const closeModal = () => {
    setModalTemplate(null);
  };

  const useThisTemplate = () => {
    if (modalTemplate) {
      setSelectedTemplate(modalTemplate);
      closeModal();
      setTimeout(() => {
        aiSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const onSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    // Scroll to AI section when a template is selected
    setTimeout(() => {
      aiSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const MAX_FILE_SIZE_MB = 5; // 5MB
  const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

  const handleFileSelect = (file) => {
    if (!file) return false;
    
    // Check file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      alert('Please select a valid image file (JPG, PNG, GIF, or WebP)');
      return false;
    }
    
    // Check file size (5MB limit)
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      alert(`File is too large (${fileSizeMB}MB). Maximum allowed size is ${MAX_FILE_SIZE_MB}MB.`);
      return false;
    }
    
    const url = URL.createObjectURL(file);
    setUploadPreview(url);
    setUploadFile(file);
    setUploadedUrl('');
    setSuggestions([]);
    return true;
  };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset the input to allow selecting the same file again
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const downloadTemplate = async (tpl, e) => {
    e.stopPropagation();
    try {
      const url = tpl.pdf || tpl.img;
      if (!url) return;
      const isAbsolute = /^https?:\/\//i.test(url);
      // If cross-origin, open in new tab (download attribute may be ignored)
      if (isAbsolute && !url.startsWith(window.location.origin)) {
        window.open(url, '_blank');
        return;
      }
      const response = await fetch(url);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const ext = tpl.pdf ? 'pdf' : (url.split('.').pop().split('?')[0] || 'jpg');
      const safeTitle = (tpl.title || 'template').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${safeTitle}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      // Fallback: try opening in new tab
      const url = tpl.pdf || tpl.img;
      if (url) window.open(url, '_blank');
    }
  };

  return (
    <>
      <Navbar user={user} isLoggedIn={isLoggedIn} onLogout={handleLogout} />
      <div className="design-page">
      <h1 className="design-title">Garden Design Studio</h1>
      
      <div className="templates-section">
        <h2 className="section-title">Design Templates</h2>
        <p className="section-subtitle">Browse our collection of garden design templates to get started</p>
        
        {loadingTemplates ? (
          <div className="templates-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton skeleton-card"></div>
            ))}
          </div>
        ) : (
          <div className="templates-grid">
            {templates.map((tpl) => (
              <div 
                key={tpl.id} 
                className={`template-card ${selectedTemplate?.id === tpl.id ? 'selected' : ''}`}
                onClick={() => openDetails(tpl)}
              >
                <div className="template-image-container">
                  <img 
                    src={tpl.img} 
                    alt={tpl.title} 
                    className="template-image" 
                    loading="lazy"
                  />
                </div>
                <div className="template-meta">
                  <h3 className="template-title" title={tpl.title}>{tpl.title}</h3>
                  <p className="template-description">{tpl.description}</p>
                  <div className="template-tags">
                    <span className="tag">{tpl.style}</span>
                    <span className="tag">{tpl.size}</span>
                    <span className="tag">{tpl.budget}</span>
                  </div>
                  <button
                    type="button"
                    className="download-btn"
                    title="Download template"
                    onClick={(e) => downloadTemplate(tpl, e)}
                  >
                    <FaDownload />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ai-section" ref={aiSectionRef}>
        <h2 className="section-title">AI-Powered Design Assistant</h2>
        <p className="section-subtitle">Upload a photo of your garden and get personalized design suggestions</p>
        
        <div 
          className={`upload-area ${isDragging ? 'active' : ''}`}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploadPreview ? (
            <div className="upload-preview">
              <img 
                src={uploadPreview} 
                alt="Upload preview" 
                className="preview-image"
              />
              <div className="preview-overlay">
                <FaUpload className="upload-icon" />
                <span>Click or drag to change photo</span>
              </div>
            </div>
          ) : (
            <div className="upload-prompt">
              <FaImage className="upload-icon" />
              <p className="upload-text">Drag & drop your garden photo here</p>
              <p className="upload-hint">or click to browse files (JPG, PNG up to 10MB)</p>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={onFileChange} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />
        </div>

        <div className="design-notes">
          <label htmlFor="ai-notes" className="notes-label">
            <FaLightbulb className="notes-icon" />
            Add notes about your design preferences (optional)
          </label>
          <textarea
            id="ai-notes"
            value={aiNotes}
            onChange={(e) => setAiNotes(e.target.value)}
            placeholder="E.g., 'I'd love a low-maintenance garden with native plants and a small seating area'"
            rows={3}
          />
        </div>

        <button 
          className={`btn btn-primary ${loadingSuggest ? 'loading' : ''}`}
          onClick={getSuggestions}
          disabled={!uploadFile || loadingSuggest}
        >
          {loadingSuggest ? (
            <>
              <FaSpinner className="spinner" />
              Generating Designs...
            </>
          ) : 'Get Design Suggestions'}
        </button>

        {loadingSuggest && (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p className="loading-text">Analyzing your garden and generating design suggestions...</p>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="suggestions-container">
            <h3 className="suggestions-title">Your Personalized Design Suggestions</h3>
            <p className="suggestions-subtitle">Based on your garden photo and preferences</p>
            
            <div className="suggestions-grid">
              {suggestions.map((suggestion, index) => (
                <div key={index} className="suggestion-card">
                  <div className="suggestion-image-container">
                    <img 
                      src={suggestion.cover_image || suggestion.img} 
                      alt={`Design Suggestion ${index + 1}`}
                      className="suggestion-image"
                      loading="lazy"
                    />
                    <div className="suggestion-overlay">
                      <button className="btn btn-outline">View Details</button>
                    </div>
                  </div>
                  <div className="suggestion-content">
                    <h4 className="suggestion-title">{suggestion.title || `Design ${index + 1}`}</h4>
                    <p className="suggestion-description">
                      {suggestion.description || 'A beautiful garden design tailored to your space'}
                    </p>
                    <div className="suggestion-meta">
                      <span className="meta-item">
                        <span className="meta-label">Style:</span>
                        <span className="meta-value">{suggestion.style || 'Modern'}</span>
                      </span>
                      <span className="meta-item">
                        <span className="meta-label">Sun:</span>
                        <span className="meta-value">{suggestion.sunlight || 'Full Sun'}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loadingSuggest && suggestions.length === 0 && uploadedUrl && (
          <div className="empty-state">
            <FaLightbulb className="empty-icon" />
            <p className="empty-text">No design suggestions found for your garden.</p>
            <button 
              className="btn btn-outline"
              onClick={getSuggestions}
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      {modalTemplate && (
        <div className="design-modal-overlay" onClick={() => setModalTemplate(null)}>
          <div className="design-modal" onClick={(e) => e.stopPropagation()}>
            <div className="design-modal-body">
              <img src={modalTemplate.img} alt={modalTemplate.title} className="design-modal-image" />
              <div className="design-modal-info">
                <h3 className="design-modal-title">{modalTemplate.title}</h3>
                {modalTemplate.description && (
                  <p className="design-modal-desc">{modalTemplate.description}</p>
                )}
                <div className="design-modal-attrs">
                  {modalTemplate.style && <span className="chip">Style: {modalTemplate.style}</span>}
                  {modalTemplate.sunlight && <span className="chip">Sunlight: {modalTemplate.sunlight}</span>}
                  {modalTemplate.size && <span className="chip">Size: {modalTemplate.size}</span>}
                  {modalTemplate.budget && <span className="chip">Budget: {modalTemplate.budget}</span>}
                </div>
              </div>
            </div>
            <div className="design-modal-actions">
              <button className="btn primary" onClick={useThisTemplate}>Use this template</button>
              <button className="btn" onClick={(e) => downloadTemplate(modalTemplate, e)}>Download</button>
              <button className="btn ghost" onClick={() => setModalTemplate(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
