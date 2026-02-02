// src/components/NodeDetailPanel.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import PropTypes from 'prop-types';
import { getNodeById } from '../data/portfolioData';

/**
 * NodeDetailPanel Component
 * Displays detailed information about selected portfolio nodes
 * Integrates with BrainScene.js and NodeCluster.js for interactive portfolio navigation
 */

const NodeDetailPanel = ({
  activeNodeId,
  nodeData,
  isVisible = false,
  onClose,
  onNavigateToNode,
  position = 'right',
  theme = 'dark'
}) => {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const backdropRef = useRef(null);
  const [nodeContent, setNodeContent] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);

  // Animation timeline reference
  const animationRef = useRef({
    panelTimeline: null,
    contentTimeline: null,
    backdropTimeline: null
  });

  // Load node content when activeNodeId changes
  useEffect(() => {
    if (!activeNodeId) {
      setNodeContent(null);
      setError(null);
      return;
    }

    const loadNodeContent = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Simulate async loading (replace with API call if needed)
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const content = getNodeById(activeNodeId);
        
        if (!content) {
          throw new Error(`Node ${activeNodeId} not found`);
        }
        
        setNodeContent(content);
        setSelectedImage(0); // Reset to first image
        
        // Emit custom event for external tracking
        window.dispatchEvent(new CustomEvent('portfolio:nodeDetailLoaded', {
          detail: { nodeId: activeNodeId, content }
        }));
        
      } catch (err) {
        console.error('Error loading node content:', err);
        setError(err.message);
        setNodeContent(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadNodeContent();
  }, [activeNodeId]);

  // Handle panel show/hide animations
  useEffect(() => {
    if (!panelRef.current || !backdropRef.current) return;

    const panel = panelRef.current;
    const backdrop = backdropRef.current;

    // Clear previous animations
    animationRef.current.panelTimeline?.kill();
    animationRef.current.backdropTimeline?.kill();
    animationRef.current.contentTimeline?.kill();

    if (isVisible && activeNodeId) {
      // Show animations
      animationRef.current.backdropTimeline = gsap.fromTo(backdrop,
        { opacity: 0, display: 'none' },
        { opacity: 1, display: 'block', duration: 0.3, ease: 'power2.out' }
      );

      const slideInFrom = position === 'right' ? { x: '100%' } : { x: '-100%' };
      
      animationRef.current.panelTimeline = gsap.fromTo(panel,
        { ...slideInFrom, opacity: 0, display: 'flex' },
        { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.1 }
      );

      // Stagger content reveal
      if (contentRef.current) {
        const contentElements = contentRef.current.querySelectorAll(
          '.node-title, .node-subtitle, .node-meta, .node-description, .node-tags, .node-features, .node-images, .node-links'
        );
        
        animationRef.current.contentTimeline = gsap.fromTo(contentElements,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, delay: 0.3, ease: 'power2.out' }
        );
      }

      // Lock scroll when panel is open
      document.body.style.overflow = 'hidden';

    } else {
      // Hide animations
      animationRef.current.panelTimeline = gsap.to(panel, {
        x: position === 'right' ? '100%' : '-100%',
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
        onComplete: () => {
          if (panel) panel.style.display = 'none';
        }
      });

      animationRef.current.backdropTimeline = gsap.to(backdrop, {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
        delay: 0.1,
        onComplete: () => {
          if (backdrop) backdrop.style.display = 'none';
        }
      });

      // Restore scroll
      document.body.style.overflow = 'auto';
    }

    return () => {
      // Cleanup on unmount
      document.body.style.overflow = 'auto';
    };
  }, [isVisible, activeNodeId, position]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isVisible) return;

      switch (e.key) {
        case 'Escape':
          handleClose();
          break;
        case 'ArrowLeft':
          if (nodeContent?.content?.images) {
            handlePrevImage();
          }
          break;
        case 'ArrowRight':
          if (nodeContent?.content?.images) {
            handleNextImage();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, nodeContent]);

  // Handle close with cleanup
  const handleClose = useCallback(() => {
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === backdropRef.current) {
      handleClose();
    }
  };

  // Handle image navigation
  const handleNextImage = () => {
    if (!nodeContent?.content?.images) return;
    setSelectedImage(prev => (prev + 1) % nodeContent.content.images.length);
  };

  const handlePrevImage = () => {
    if (!nodeContent?.content?.images) return;
    setSelectedImage(prev => (prev - 1 + nodeContent.content.images.length) % nodeContent.content.images.length);
  };

  // Handle tag click
  const handleTagClick = (tag) => {
    console.log(`Tag clicked: ${tag}`);
    // Could implement tag-based filtering here
  };

  // Handle link click
  const handleLinkClick = (url, type) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      
      // Track external link click
      window.dispatchEvent(new CustomEvent('portfolio:externalLinkClicked', {
        detail: { nodeId: activeNodeId, linkType: type, url }
      }));
    }
  };

  // Get theme styles
  const getThemeStyles = () => {
    const themes = {
      dark: {
        bg: '#0f172a',
        text: '#f8fafc',
        accent: '#4F46E5',
        muted: '#64748b',
        border: '#334155',
        hover: '#1e293b'
      },
      light: {
        bg: '#f8fafc',
        text: '#0f172a',
        accent: '#4F46E5',
        muted: '#64748b',
        border: '#e2e8f0',
        hover: '#f1f5f9'
      }
    };
    
    return themes[theme] || themes.dark;
  };

  const themeStyles = getThemeStyles();

  // Render loading state
  if (isLoading) {
    return (
      <div 
        ref={backdropRef}
        className="node-detail-backdrop"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(4px)',
          zIndex: 9998,
          display: 'none'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: themeStyles.text,
          textAlign: 'center'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: `3px solid ${themeStyles.accent}`,
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }} />
          <p style={{ color: themeStyles.text }}>Loading portfolio details...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error && !nodeContent) {
    return (
      <div 
        ref={backdropRef}
        onClick={handleBackdropClick}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(4px)',
          zIndex: 9998,
          display: 'none'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: themeStyles.bg,
          padding: '40px',
          borderRadius: '12px',
          maxWidth: '500px',
          width: '90%',
          color: themeStyles.text
        }}>
          <h3 style={{ color: '#ef4444', marginBottom: '20px' }}>Error Loading Content</h3>
          <p style={{ marginBottom: '30px', color: themeStyles.muted }}>{error}</p>
          <button
            onClick={handleClose}
            style={{
              background: themeStyles.accent,
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  // Main panel content
  return (
    <>
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={handleBackdropClick}
        className="node-detail-backdrop"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(4px)',
          zIndex: 9998,
          display: 'none',
          cursor: 'pointer'
        }}
        aria-hidden={!isVisible}
        aria-label="Close detail panel"
      />

      {/* Main Panel */}
      <div
        ref={panelRef}
        className="node-detail-panel"
        style={{
          position: 'fixed',
          top: 0,
          [position]: 0,
          width: 'min(90vw, 600px)',
          height: '100vh',
          backgroundColor: themeStyles.bg,
          color: themeStyles.text,
          zIndex: 9999,
          display: 'none',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '-5px 0 25px rgba(0, 0, 0, 0.3)'
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-detail-title"
        aria-describedby="node-detail-description"
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="node-detail-close"
          style={{
            position: 'absolute',
            top: '20px',
            [position === 'right' ? 'left' : 'right']: '20px',
            background: 'transparent',
            border: 'none',
            color: themeStyles.text,
            fontSize: '24px',
            cursor: 'pointer',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.2s',
            zIndex: 10000
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = themeStyles.hover}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          aria-label="Close detail panel"
        >
          ×
        </button>

        {/* Content container */}
        <div
          ref={contentRef}
          className="node-detail-content"
          style={{
            padding: '40px 30px',
            height: '100%',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {nodeContent ? (
            <>
              {/* Node type indicator */}
              <div className="node-type-indicator" style={{
                display: 'inline-block',
                background: themeStyles.accent,
                color: 'white',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '20px'
              }}>
                {nodeContent.clusterType}
              </div>

              {/* Title */}
              <h1 id="node-detail-title" className="node-title" style={{
                fontSize: '2.5rem',
                fontWeight: '700',
                lineHeight: '1.2',
                marginBottom: '10px',
                color: themeStyles.text
              }}>
                {nodeContent.title}
              </h1>

              {/* Subtitle */}
              {nodeContent.subtitle && (
                <h2 className="node-subtitle" style={{
                  fontSize: '1.2rem',
                  fontWeight: '400',
                  color: themeStyles.accent,
                  marginBottom: '30px'
                }}>
                  {nodeContent.subtitle}
                </h2>
              )}

              {/* Description */}
              <p id="node-detail-description" className="node-description" style={{
                fontSize: '1.1rem',
                lineHeight: '1.6',
                marginBottom: '30px',
                color: themeStyles.muted
              }}>
                {nodeContent.description}
              </p>

              {/* Metadata */}
              <div className="node-meta" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '15px',
                marginBottom: '30px',
                paddingBottom: '30px',
                borderBottom: `1px solid ${themeStyles.border}`
              }}>
                {nodeContent.year && (
                  <div>
                    <div style={{ fontSize: '12px', color: themeStyles.muted, marginBottom: '5px' }}>YEAR</div>
                    <div style={{ fontSize: '16px', fontWeight: '600' }}>{nodeContent.year}</div>
                  </div>
                )}
                {nodeContent.status && (
                  <div>
                    <div style={{ fontSize: '12px', color: themeStyles.muted, marginBottom: '5px' }}>STATUS</div>
                    <div style={{ fontSize: '16px', fontWeight: '600' }}>{nodeContent.status}</div>
                  </div>
                )}
                {nodeContent.proficiency && (
                  <div>
                    <div style={{ fontSize: '12px', color: themeStyles.muted, marginBottom: '5px' }}>PROFICIENCY</div>
                    <div style={{ fontSize: '16px', fontWeight: '600' }}>{nodeContent.proficiency}%</div>
                  </div>
                )}
                {nodeContent.years && (
                  <div>
                    <div style={{ fontSize: '12px', color: themeStyles.muted, marginBottom: '5px' }}>EXPERIENCE</div>
                    <div style={{ fontSize: '16px', fontWeight: '600' }}>{nodeContent.years} years</div>
                  </div>
                )}
              </div>

              {/* Full content */}
              {nodeContent.content && (
                <div className="node-full-content" style={{ marginBottom: '30px' }}>
                  {nodeContent.content.overview && (
                    <div className="node-overview" style={{ marginBottom: '25px' }}>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '15px', color: themeStyles.text }}>Overview</h3>
                      <p style={{ lineHeight: '1.6', color: themeStyles.muted }}>{nodeContent.content.overview}</p>
                    </div>
                  )}

                  {/* Features */}
                  {nodeContent.content.features && nodeContent.content.features.length > 0 && (
                    <div className="node-features" style={{ marginBottom: '25px' }}>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '15px', color: themeStyles.text }}>Features</h3>
                      <ul style={{ listStyle: 'none', padding: 0 }}>
                        {nodeContent.content.features.map((feature, index) => (
                          <li key={index} style={{
                            padding: '10px 0',
                            borderBottom: `1px solid ${themeStyles.border}`,
                            display: 'flex',
                            alignItems: 'flex-start',
                            color: themeStyles.muted
                          }}>
                            <span style={{ color: themeStyles.accent, marginRight: '10px' }}>✓</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Technologies */}
                  {nodeContent.content.technologies && nodeContent.content.technologies.length > 0 && (
                    <div className="node-technologies" style={{ marginBottom: '25px' }}>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '15px', color: themeStyles.text }}>
                        {nodeContent.clusterType === 'projects' ? 'Technologies' : 'Expertise'}
                      </h3>
                      <div className="node-tags" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {nodeContent.content.technologies.map((tech, index) => (
                          <span
                            key={index}
                            onClick={() => handleTagClick(tech)}
                            style={{
                              background: themeStyles.hover,
                              color: themeStyles.text,
                              padding: '6px 12px',
                              borderRadius: '20px',
                              fontSize: '14px',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              border: `1px solid ${themeStyles.border}`
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = themeStyles.accent}
                            onMouseLeave={(e) => e.target.style.backgroundColor = themeStyles.hover}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Image gallery */}
              {nodeContent.content?.images && nodeContent.content.images.length > 0 && (
                <div className="node-images" style={{ marginBottom: '30px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '15px', color: themeStyles.text }}>Gallery</h3>
                  <div style={{ position: 'relative' }}>
                    <div style={{
                      width: '100%',
                      aspectRatio: '16/9',
                      background: themeStyles.hover,
                      borderRadius: '8px',
                      overflow: 'hidden',
                      marginBottom: '10px'
                    }}>
                      <div style={{
                        width: '100%',
                        height: '100%',
                        backgroundImage: `url(${nodeContent.content.images[selectedImage]})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        transition: 'opacity 0.3s'
                      }} />
                    </div>
                    
                    {nodeContent.content.images.length > 1 && (
                      <>
                        <button
                          onClick={handlePrevImage}
                          style={{
                            position: 'absolute',
                            left: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'rgba(15, 23, 42, 0.7)',
                            border: 'none',
                            color: 'white',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px'
                          }}
                          aria-label="Previous image"
                        >
                          ‹
                        </button>
                        <button
                          onClick={handleNextImage}
                          style={{
                            position: 'absolute',
                            right: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'rgba(15, 23, 42, 0.7)',
                            border: 'none',
                            color: 'white',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px'
                          }}
                          aria-label="Next image"
                        >
                          ›
                        </button>
                        
                        {/* Image indicators */}
                        <div style={{
                          display: 'flex',
                          justifyContent: 'center',
                          gap: '8px',
                          marginTop: '15px'
                        }}>
                          {nodeContent.content.images.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedImage(index)}
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                border: 'none',
                                background: index === selectedImage ? themeStyles.accent : themeStyles.border,
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                              }}
                              aria-label={`Go to image ${index + 1}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Links */}
              {nodeContent.content?.links && (
                <div className="node-links" style={{ marginBottom: '30px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '15px', color: themeStyles.text }}>Links</h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {nodeContent.content.links.demo && (
                      <button
                        onClick={() => handleLinkClick(nodeContent.content.links.demo, 'demo')}
                        style={{
                          background: themeStyles.accent,
                          color: 'white',
                          border: 'none',
                          padding: '10px 20px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <span>🌐</span> Live Demo
                      </button>
                    )}
                    {nodeContent.content.links.github && (
                      <button
                        onClick={() => handleLinkClick(nodeContent.content.links.github, 'github')}
                        style={{
                          background: themeStyles.hover,
                          color: themeStyles.text,
                          border: `1px solid ${themeStyles.border}`,
                          padding: '10px 20px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <span>💻</span> View Code
                      </button>
                    )}
                    {nodeContent.content.links.caseStudy && (
                      <button
                        onClick={() => handleLinkClick(nodeContent.content.links.caseStudy, 'caseStudy')}
                        style={{
                          background: themeStyles.hover,
                          color: themeStyles.text,
                          border: `1px solid ${themeStyles.border}`,
                          padding: '10px 20px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <span>📄</span> Case Study
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: themeStyles.muted }}>
              <div style={{ fontSize: '48px', marginBottom: '20px' }}>👆</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '10px', color: themeStyles.text }}>Select a Node</h3>
              <p>Click on any node in the 3D visualization to view its details here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Global styles for animations */}
      <style jsx="true">{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .node-detail-content::-webkit-scrollbar {
          width: 6px;
        }
        
        .node-detail-content::-webkit-scrollbar-track {
          background: ${themeStyles.bg};
        }
        
        .node-detail-content::-webkit-scrollbar-thumb {
          background: ${themeStyles.border};
          border-radius: 3px;
        }
        
        .node-detail-content::-webkit-scrollbar-thumb:hover {
          background: ${themeStyles.accent};
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .node-detail-panel {
            width: 100vw !important;
          }
          
          .node-detail-content {
            padding: 30px 20px !important;
          }
          
          h1.node-title {
            font-size: 2rem !important;
          }
        }
        
        @media (max-width: 480px) {
          .node-meta {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
};

// PropTypes for better developer experience
NodeDetailPanel.propTypes = {
  activeNodeId: PropTypes.string,
  nodeData: PropTypes.object,
  isVisible: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onNavigateToNode: PropTypes.func,
  position: PropTypes.oneOf(['left', 'right']),
  theme: PropTypes.oneOf(['dark', 'light'])
};

export default React.memo(NodeDetailPanel, (prevProps, nextProps) => {
  // Only re-render when necessary props change
  return (
    prevProps.activeNodeId === nextProps.activeNodeId &&
    prevProps.isVisible === nextProps.isVisible &&
    prevProps.position === nextProps.position &&
    prevProps.theme === nextProps.theme
  );
});