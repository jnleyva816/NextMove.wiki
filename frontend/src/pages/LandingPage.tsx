import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { TypeAnimation } from 'react-type-animation';
import { useRef } from 'react';

interface FlowConnection {
  from: string;
  to: string;
  value: number;
  color: string;
}

// Interactive Journey Flow Component for Landing Page
const InteractiveJourneyFlow = () => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  // Hardcoded demo data
  const demoStats = {
    total: 15,
    applied: 3,
    interviewing: 4,
    offered: 2,
    rejected: 6,
    totalInterviews: 8
  };

  // Flow nodes with hardcoded data
  const flowNodes = [
    {
      id: 'applications',
      title: 'Applications',
      value: demoStats.total,
      percentage: 100,
      color: '#667eea',
      icon: '📝',
      x: 80,
      y: 300
    },
    {
      id: 'pending',
      title: 'Applied',
      value: demoStats.applied,
      percentage: Math.round((demoStats.applied / demoStats.total) * 100),
      color: '#fcd34d',
      icon: '⏳',
      x: 450,
      y: 80
    },
    {
      id: 'interviewing',
      title: 'Interviewing',
      value: demoStats.interviewing,
      percentage: Math.round((demoStats.interviewing / demoStats.total) * 100),
      color: '#fb923c',
      icon: '🎤',
      x: 450,
      y: 240
    },
    {
      id: 'interviews',
      title: 'Total Interviews',
      value: demoStats.totalInterviews,
      percentage: Math.round((demoStats.totalInterviews / demoStats.total) * 100),
      color: '#e879f9',
      icon: '💼',
      x: 750,
      y: 240
    },
    {
      id: 'offers',
      title: 'Offers',
      value: demoStats.offered,
      percentage: Math.round((demoStats.offered / demoStats.total) * 100),
      color: '#43e97b',
      icon: '🎉',
      x: 450,
      y: 400
    },
    {
      id: 'rejected',
      title: 'Rejected',
      value: demoStats.rejected,
      percentage: Math.round((demoStats.rejected / demoStats.total) * 100),
      color: '#ef4444',
      icon: '❌',
      x: 450,
      y: 560
    }
  ];

  // Flow connections with hardcoded data
  const flowConnections = [
    {
      from: 'applications',
      to: 'pending',
      value: demoStats.applied,
      color: '#fcd34d'
    },
    {
      from: 'applications',
      to: 'interviewing',
      value: demoStats.interviewing,
      color: '#fb923c'
    },
    {
      from: 'interviewing',
      to: 'interviews',
      value: demoStats.totalInterviews,
      color: '#e879f9'
    },
    {
      from: 'applications',
      to: 'offers',
      value: demoStats.offered,
      color: '#43e97b'
    },
    {
      from: 'applications',
      to: 'rejected',
      value: demoStats.rejected,
      color: '#ef4444'
    }
  ];

  // Create SVG flow paths
  const createFlowPath = (connection: FlowConnection) => {
    const fromNode = flowNodes.find(n => n.id === connection.from);
    const toNode = flowNodes.find(n => n.id === connection.to);
    if (!fromNode || !toNode) return '';
    
    const fromX = fromNode.x + 120;
    const fromY = fromNode.y + 40;
    const toX = toNode.x;
    const toY = toNode.y + 40;
    
    const midX = (fromX + toX) / 2;
    const controlX1 = fromX + (midX - fromX) * 0.7;
    const controlX2 = toX - (toX - midX) * 0.7;
    
    return `M ${fromX} ${fromY} C ${controlX1} ${fromY} ${controlX2} ${toY} ${toX} ${toY}`;
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Only handle wheel events when hovering over the component
  const handleWheel = (e: React.WheelEvent) => {
    if (!isHovering) return; // Don't handle wheel events if not hovering
    
    e.preventDefault();
    const zoomFactor = 0.1;
    const newZoom = e.deltaY > 0 
      ? Math.max(0.5, zoom - zoomFactor)
      : Math.min(3, zoom + zoomFactor);
    setZoom(newZoom);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="relative bg-light-surface dark:bg-dark-surface rounded-lg border border-light-border dark:border-dark-border overflow-hidden">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={() => setZoom(Math.min(3, zoom + 0.2))}
          className="bg-primary text-white p-2 rounded hover:bg-primary/90 transition-colors shadow-lg"
          title="Zoom In"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
        <button
          onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
          className="bg-primary text-white p-2 rounded hover:bg-primary/90 transition-colors shadow-lg"
          title="Zoom Out"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
          </svg>
        </button>
        <button
          onClick={resetView}
          className="bg-secondary text-white p-2 rounded hover:bg-secondary/90 transition-colors shadow-lg"
          title="Reset View"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 left-4 z-10 bg-black/50 text-white text-xs p-2 rounded">
        <div>🖱️ Drag to pan</div>
        <div>🔍 {isHovering ? 'Scroll to zoom' : 'Hover to zoom'}</div>
      </div>

      {/* SVG Flow Chart */}
      <div 
        className={`w-full h-96 overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp();
          setIsHovering(false);
        }}
        onMouseEnter={() => setIsHovering(true)}
        onWheel={handleWheel}
      >
        <svg
          ref={svgRef}
          className="w-full h-full"
          viewBox="0 0 1000 650"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isDragging ? 'none' : 'transform 0.2s ease-out'
          }}
        >
          <defs>
            {/* Gradient definitions */}
            {flowConnections.map((connection, index) => (
              <linearGradient key={index} id={`demoGradient-${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={connection.color} stopOpacity="0.8" />
                <stop offset="50%" stopColor={connection.color} stopOpacity="1" />
                <stop offset="100%" stopColor={connection.color} stopOpacity="0.8" />
              </linearGradient>
            ))}
            
            {/* Node shadow filter */}
            <filter id="demoNodeShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.3"/>
            </filter>

            {/* Animated flow pattern */}
            <pattern id="flowPattern" x="0" y="0" width="20" height="4" patternUnits="userSpaceOnUse">
              <rect width="10" height="4" fill="white" opacity="0.8" />
              <rect x="10" width="10" height="4" fill="transparent" />
            </pattern>
          </defs>

          {/* Animated background grid */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" className="text-light-text dark:text-dark-text" />

          {/* Flow Lines */}
          {flowConnections.map((connection, index) => {
            const pathD = createFlowPath(connection);
            const strokeWidth = Math.max(6, Math.min(20, connection.value * 1.5));
            
            return (
              <g key={index}>
                {/* Background flow line */}
                <path
                  d={pathD}
                  stroke={connection.color}
                  strokeWidth={strokeWidth}
                  fill="none"
                  opacity="0.3"
                />
                {/* Animated flow line */}
                <path
                  d={pathD}
                  stroke={`url(#demoGradient-${index})`}
                  strokeWidth={strokeWidth - 2}
                  fill="none"
                  strokeDasharray="15 10"
                  opacity="0.8"
                  style={{
                    animation: `flowAnimation 3s linear infinite`,
                    animationDelay: `${index * 0.5}s`
                  }}
                />
              </g>
            );
          })}

          {/* Flow Nodes */}
          {flowNodes.map((node, index) => (
            <g key={node.id}>
              {/* Node background with hover effect */}
              <circle
                cx={node.x + 60}
                cy={node.y + 40}
                r="45"
                fill={node.color}
                opacity="0.1"
                style={{
                  animation: `pulseRing 4s ease-in-out infinite`,
                  animationDelay: `${index * 0.3}s`
                }}
              />
              
              {/* Main node */}
              <rect
                x={node.x}
                y={node.y}
                width="120"
                height="80"
                rx="16"
                fill={node.color}
                filter="url(#demoNodeShadow)"
                style={{
                  animation: `nodeFloat 3s ease-in-out infinite`,
                  animationDelay: `${index * 0.2}s`
                }}
              />
              
              {/* Node icon */}
              <text
                x={node.x + 60}
                y={node.y + 30}
                textAnchor="middle"
                className="text-2xl"
              >
                {node.icon}
              </text>
              
              {/* Node value */}
              <text
                x={node.x + 60}
                y={node.y + 55}
                textAnchor="middle"
                className="text-lg font-bold fill-white"
              >
                {node.value}
              </text>
              
              {/* Node title */}
              <text
                x={node.x + 60}
                y={node.y + 95}
                textAnchor="middle"
                className="text-sm font-medium fill-light-text dark:fill-dark-text"
              >
                {node.title}
              </text>
              
              {/* Node percentage */}
              <text
                x={node.x + 60}
                y={node.y + 110}
                textAnchor="middle"
                className="text-xs fill-light-text-secondary dark:fill-dark-text-secondary"
              >
                {node.percentage}%
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes flowAnimation {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -25; }
        }
        
        @keyframes pulseRing {
          0% { r: 45; opacity: 0.1; }
          50% { r: 55; opacity: 0.05; }
          100% { r: 45; opacity: 0.1; }
        }
        
        @keyframes nodeFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
      `}</style>
    </div>
  );
};

function LandingPage() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  
  // Refs for scroll animations
  const heroRef = useRef(null);
  const aboutRef = useRef(null);
  const featuresRef = useRef(null);
  const pricingRef = useRef(null);
  const teamRef = useRef(null);
  
  // InView hooks for scroll-triggered animations
  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const aboutInView = useInView(aboutRef, { once: true, margin: "-100px" });
  const featuresInView = useInView(featuresRef, { once: true, margin: "-100px" });
  const pricingInView = useInView(pricingRef, { once: true, margin: "-100px" });
  const teamInView = useInView(teamRef, { once: true, margin: "-100px" });

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1
      }
    }
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const slideInLeft = {
    hidden: { opacity: 0, x: -100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const slideInRight = {
    hidden: { opacity: 0, x: 100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text">
      {/* Navigation Header */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 w-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-sm z-50 border-b border-light-border dark:border-dark-border"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <motion.h1 
                  whileHover={{ scale: 1.05 }}
                  className="text-2xl font-bold text-primary cursor-pointer"
                  onClick={() => scrollToSection('hero')}
                >
                  NextMove
                </motion.h1>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="ml-10 flex items-baseline space-x-8"
              >
                {['About', 'Features', 'Pricing', 'Team'].map((item, index) => (
                  <motion.button
                    key={item}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index, duration: 0.5 }}
                    whileHover={{ scale: 1.05, color: "var(--primary)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => scrollToSection(item.toLowerCase())}
                    className="hover:text-primary transition-colors"
                  >
                    {item}
                  </motion.button>
                ))}
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/login')}
                  className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                >
                  Login
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/register')}
                  className="border border-primary text-primary px-4 py-2 rounded-md hover:bg-primary hover:text-white transition-colors"
                >
                  Sign Up
                </motion.button>
              </motion.div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md text-light-text dark:text-dark-text hover:text-primary focus:outline-none"
                aria-label="Toggle mobile menu"
              >
                <motion.svg 
                  className="h-6 w-6" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  animate={{ rotate: isMenuOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </motion.svg>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <motion.div
          initial={false}
          animate={{ height: isMenuOpen ? 'auto' : 0, opacity: isMenuOpen ? 1 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="md:hidden overflow-hidden"
          data-testid="mobile-nav-menu"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-light-surface dark:bg-dark-surface border-t border-light-border dark:border-dark-border">
            {['About', 'Features', 'Pricing', 'Team'].map((item, index) => (
              <motion.button
                key={item}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isMenuOpen ? 1 : 0, x: isMenuOpen ? 0 : -20 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                onClick={() => scrollToSection(item.toLowerCase())}
                className="block px-3 py-2 text-base font-medium hover:text-primary transition-colors w-full text-left"
              >
                {item}
              </motion.button>
            ))}
            <div className="pt-4 pb-3 border-t border-light-border dark:border-dark-border">
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isMenuOpen ? 1 : 0, x: isMenuOpen ? 0 : -20 }}
                transition={{ delay: 0.4, duration: 0.3 }}
                onClick={() => navigate('/login')}
                className="block w-full text-left px-3 py-2 text-base font-medium bg-primary text-white rounded-md mb-2 hover:bg-primary/90 transition-colors"
              >
                Login
              </motion.button>
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isMenuOpen ? 1 : 0, x: isMenuOpen ? 0 : -20 }}
                transition={{ delay: 0.5, duration: 0.3 }}
                onClick={() => navigate('/register')}
                className="block w-full text-left px-3 py-2 text-base font-medium border border-primary text-primary rounded-md hover:bg-primary hover:text-white transition-colors"
              >
                Sign Up
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.nav>

      {/* Hero Section */}
      <section id="hero" className="pt-20 pb-16 px-4 sm:px-6 lg:px-8" ref={heroRef}>
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial="hidden"
            animate={heroInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="text-center"
          >
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl md:text-6xl font-bold text-light-text dark:text-dark-text mb-6"
            >
              Track Your <motion.span 
                className="text-primary"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
              >
                Next Move
              </motion.span>
            </motion.h1>
            
            <motion.div variants={fadeInUp} className="mb-8">
              <TypeAnimation
                sequence={[
                  'A comprehensive job application tracking system',
                  2000,
                  'Track your career journey with intelligent insights',
                  2000,
                  'Seamless organization for your job search',
                  2000,
                  'Land your dream job with NextMove',
                  2000,
                ]}
                wrapper="p"
                speed={50}
                style={{ 
                  fontSize: '1.25rem', 
                  display: 'inline-block',
                  minHeight: '3rem'
                }}
                className="text-xl md:text-2xl text-light-text-secondary dark:text-dark-text-secondary max-w-3xl mx-auto"
                repeat={Infinity}
              />
            </motion.div>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/register')}
                className="bg-primary text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary/90 transition-colors shadow-lg"
              >
                Get Started Free
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => scrollToSection('features')}
                className="border border-primary text-primary px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary hover:text-white transition-colors"
              >
                Learn More
              </motion.button>
            </motion.div>
          </motion.div>
          
          {/* Hero Image/Dashboard Preview */}
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 100 }}
            transition={{ delay: 1, duration: 0.8, ease: "easeOut" }}
            style={{ y }}
            className="mt-16 relative"
          >
            <InteractiveJourneyFlow />
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 bg-light-surface dark:bg-dark-surface" ref={aboutRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            animate={aboutInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-light-text dark:text-dark-text mb-4">
              About NextMove
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-light-text-secondary dark:text-dark-text-secondary max-w-3xl mx-auto">
              NextMove is a full-stack application designed to revolutionize how you manage your job search. 
              Built with modern technologies and production-ready practices.
            </motion.p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate={aboutInView ? "visible" : "hidden"}
              variants={slideInLeft}
            >
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-6">Why NextMove?</h3>
              <motion.ul 
                variants={staggerContainer}
                className="space-y-4"
              >
                {[
                  {
                    title: "Comprehensive Tracking",
                    description: "Track every application, interview, and follow-up in one centralized dashboard."
                  },
                  {
                    title: "Smart Analytics", 
                    description: "Get insights into your job search patterns and optimize your strategy."
                  },
                  {
                    title: "Secure & Reliable",
                    description: "Enterprise-grade security with comprehensive testing and CI/CD practices."
                  }
                ].map((item, index) => (
                  <motion.li 
                    key={index}
                    variants={fadeInUp}
                    whileHover={{ x: 10 }}
                    className="flex items-start"
                  >
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={aboutInView ? { scale: 1 } : { scale: 0 }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                      className="w-6 h-6 bg-primary rounded-full flex items-center justify-center mr-3 mt-0.5"
                    >
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </motion.div>
                    <div>
                      <h4 className="font-semibold text-light-text dark:text-dark-text">{item.title}</h4>
                      <p className="text-light-text-secondary dark:text-dark-text-secondary">{item.description}</p>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
            
            <motion.div
              initial="hidden"
              animate={aboutInView ? "visible" : "hidden"}
              variants={slideInRight}
              whileHover={{ scale: 1.05 }}
              className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-8 text-center"
            >
              <motion.div 
                animate={{ 
                  y: [0, -10, 0]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </motion.div>
              <h4 className="text-xl font-bold text-light-text dark:text-dark-text mb-2">Built for Success</h4>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Modern architecture with Spring Boot backend, React frontend, and complete DevOps pipeline.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16" ref={featuresRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            animate={featuresInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-light-text dark:text-dark-text mb-4">
              Powerful Features
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-light-text-secondary dark:text-dark-text-secondary max-w-3xl mx-auto">
              Everything you need to manage your job search effectively and land your next opportunity.
            </motion.p>
          </motion.div>
          
          <motion.div 
            initial="hidden"
            animate={featuresInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                ),
                title: "Application Tracking",
                description: "Track job applications with detailed status workflows and timeline management."
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                ),
                title: "Contact Management",
                description: "Manage company contacts, recruiters, and networking connections efficiently."
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                ),
                title: "Interview Scheduling",
                description: "Schedule and track interviews with integrated calendar and reminder system."
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                ),
                title: "Analytics Dashboard",
                description: "Visualize your job search progress with detailed charts and performance metrics."
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                ),
                title: "Secure & Private",
                description: "Enterprise-grade security with JWT authentication and encrypted data storage."
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                ),
                title: "Responsive Design",
                description: "Beautiful, modern interface that works seamlessly across all devices."
              }
            ].map((feature, index) => (
              <motion.div 
                key={index}
                variants={scaleIn}
                whileHover={{ 
                  scale: 1.05, 
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  y: -5
                }}
                className="bg-light-surface dark:bg-dark-surface p-6 rounded-lg border border-light-border dark:border-dark-border hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-light-text dark:text-dark-text mb-2">
                  {feature.title}
                </h3>
                <p className="text-light-text-secondary dark:text-dark-text-secondary">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 bg-light-surface dark:bg-dark-surface" ref={pricingRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            animate={pricingInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-light-text dark:text-dark-text mb-4">
              Choose Your Plan
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-light-text-secondary dark:text-dark-text-secondary max-w-3xl mx-auto">
              Select the perfect plan for your job search journey. Start free and upgrade as you grow.
            </motion.p>
          </motion.div>
          
          <motion.div 
            initial="hidden"
            animate={pricingInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                name: "Starter",
                price: "Free",
                period: "Forever",
                description: "Perfect for getting started with job tracking",
                features: [
                  "Up to 10 job applications",
                  "Basic application tracking",
                  "Simple dashboard",
                  "Email support",
                  "Mobile responsive"
                ],
                cta: "Get Started",
                popular: false
              },
              {
                name: "Professional",
                price: "$9",
                period: "per month",
                description: "For serious job seekers who want more features",
                features: [
                  "Unlimited applications",
                  "Advanced analytics",
                  "Interview scheduling",
                  "Contact management",
                  "Priority support",
                  "Data export",
                  "Custom tags & notes"
                ],
                cta: "Start Free Trial",
                popular: true
              },
              {
                name: "Enterprise",
                price: "$29",
                period: "per month",
                description: "For teams and career services organizations",
                features: [
                  "Everything in Professional",
                  "Team collaboration",
                  "Admin dashboard",
                  "API access",
                  "Custom integrations",
                  "24/7 phone support",
                  "Custom training"
                ],
                cta: "Contact Sales",
                popular: false
              }
            ].map((plan, index) => (
              <motion.div 
                key={index} 
                variants={scaleIn}
                whileHover={{ 
                  scale: plan.popular ? 1.08 : 1.05,
                  y: plan.popular ? -10 : -5,
                  boxShadow: plan.popular 
                    ? "0 20px 40px rgba(0,0,0,0.15)" 
                    : "0 10px 25px rgba(0,0,0,0.1)"
                }}
                className={`relative bg-light-background dark:bg-dark-background p-8 rounded-lg border ${
                  plan.popular ? 'border-primary shadow-lg scale-105' : 'border-light-border dark:border-dark-border'
                }`}
              >
                {plan.popular && (
                  <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                  >
                    <motion.span 
                      animate={{ 
                        scale: [1, 1.1, 1],
                        backgroundColor: ["#3B82F6", "#1D4ED8", "#3B82F6"]
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity,
                        repeatType: "reverse"
                      }}
                      className="bg-primary text-white px-4 py-1 rounded-full text-sm font-medium"
                    >
                      Most Popular
                    </motion.span>
                  </motion.div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">{plan.name}</h3>
                  <div className="mb-2">
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={pricingInView ? { scale: 1 } : { scale: 0 }}
                      transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                      className="text-4xl font-bold text-light-text dark:text-dark-text"
                    >
                      {plan.price}
                    </motion.span>
                    {plan.period !== "Forever" && (
                      <span className="text-light-text-secondary dark:text-dark-text-secondary ml-2">{plan.period}</span>
                    )}
                  </div>
                  <p className="text-light-text-secondary dark:text-dark-text-secondary">{plan.description}</p>
                </div>
                <motion.ul 
                  variants={staggerContainer}
                  className="space-y-3 mb-8"
                >
                  {plan.features.map((feature, featureIndex) => (
                    <motion.li 
                      key={featureIndex} 
                      variants={fadeInUp}
                      whileHover={{ x: 5 }}
                      className="flex items-center"
                    >
                      <motion.svg 
                        initial={{ scale: 0, rotate: -180 }}
                        animate={pricingInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -180 }}
                        transition={{ delay: 0.5 + featureIndex * 0.1, duration: 0.3 }}
                        className="w-5 h-5 text-primary mr-3" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </motion.svg>
                      <span className="text-light-text-secondary dark:text-dark-text-secondary">{feature}</span>
                    </motion.li>
                  ))}
                </motion.ul>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/register')}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    plan.popular 
                      ? 'bg-primary text-white hover:bg-primary/90' 
                      : 'border border-primary text-primary hover:bg-primary hover:text-white'
                  }`}
                >
                  {plan.cta}
                </motion.button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="py-16" ref={teamRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            animate={teamInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-light-text dark:text-dark-text mb-4">
              About the Team
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-light-text-secondary dark:text-dark-text-secondary max-w-3xl mx-auto">
              NextMove is built by experienced developers who understand the challenges of modern job searching.
            </motion.p>
          </motion.div>
          
          <motion.div 
            initial="hidden"
            animate={teamInView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16"
          >
            {[
              {
                name: "Development Team",
                role: "Full-Stack Engineers",
                description: "Experienced engineers building robust, scalable solutions with modern technologies.",
                avatar: "👩‍💻"
              },
              {
                name: "Design Team", 
                role: "UX/UI Designers",
                description: "Creating intuitive, user-friendly interfaces that make job tracking effortless.",
                avatar: "🎨"
              },
              {
                name: "Career Experts",
                role: "Industry Specialists",
                description: "Career professionals ensuring our features meet real-world job search needs.",
                avatar: "💼"
              }
            ].map((member, index) => (
              <motion.div 
                key={index} 
                variants={scaleIn}
                whileHover={{ 
                  scale: 1.05,
                  y: -10
                }}
                className="text-center group cursor-pointer"
              >
                <motion.div 
                  animate={{ 
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 3,
                    repeat: Infinity,
                    repeatType: "reverse",
                    delay: index * 0.5
                  }}
                  className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl group-hover:bg-primary/20 transition-colors"
                >
                  {member.avatar}
                </motion.div>
                <h3 className="text-xl font-semibold text-light-text dark:text-dark-text mb-2">{member.name}</h3>
                <p className="text-primary font-medium mb-2">{member.role}</p>
                <p className="text-light-text-secondary dark:text-dark-text-secondary">{member.description}</p>
              </motion.div>
            ))}
          </motion.div>
          
          <motion.div 
            initial="hidden"
            animate={teamInView ? "visible" : "hidden"}
            variants={fadeInUp}
            whileHover={{ scale: 1.02 }}
            className="bg-light-surface dark:bg-dark-surface rounded-lg p-8 text-center border border-light-border dark:border-dark-border"
          >
            <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-4">Our Mission</h3>
            <p className="text-lg text-light-text-secondary dark:text-dark-text-secondary max-w-4xl mx-auto">
              We believe that finding the right job shouldn't be overwhelming. NextMove combines powerful tracking capabilities 
              with intuitive design to help job seekers stay organized, track their progress, and ultimately land their dream position. 
              Our platform is built with enterprise-grade security and modern development practices to ensure reliability and scalability.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-light-surface dark:bg-dark-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              animate={{ 
                rotate: [0, 360],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 10,
                repeat: Infinity,
                ease: "linear"
              }}
              className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <span className="text-2xl">📧</span>
            </motion.div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-light-text dark:text-dark-text mb-4">
              Stay Updated with NextMove
            </h2>
            
            <p className="text-xl text-light-text-secondary dark:text-dark-text-secondary mb-8 max-w-2xl mx-auto">
              Get the latest job search tips, feature updates, and career insights delivered straight to your inbox. 
              Join our community of successful job seekers.
            </p>
            
            <motion.form 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="max-w-md mx-auto"
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const email = formData.get('email') as string;
                const firstName = formData.get('firstName') as string;
                
                // Here you would typically send this to your backend
                fetch('/api/newsletter/subscribe', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ email, firstName }),
                })
                .then(response => response.json())
                .then(data => {
                  if (data.success) {
                    alert('Successfully subscribed to newsletter!');
                    (e.target as HTMLFormElement).reset();
                  } else {
                    alert(data.message || 'Subscription failed. Please try again.');
                  }
                })
                .catch(error => {
                  console.error('Error:', error);
                  alert('An error occurred. Please try again.');
                });
              }}
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <motion.input
                  whileFocus={{ scale: 1.02 }}
                  type="text"
                  name="firstName"
                  placeholder="First Name (optional)"
                  className="flex-1 px-4 py-3 rounded-lg border border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <motion.input
                  whileFocus={{ scale: 1.02 }}
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                  className="flex-1 px-4 py-3 rounded-lg border border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors whitespace-nowrap"
                >
                  Subscribe
                </motion.button>
              </div>
              
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mt-3">
                No spam, ever. Unsubscribe at any time.
              </p>
            </motion.form>
            
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
              className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-light-text-secondary dark:text-dark-text-secondary"
            >
              <div className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Weekly job search tips</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Feature updates</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Career insights</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Success stories</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative"
        >
          {/* Animated background elements */}
          <motion.div
            animate={{ 
              rotate: [0, 360],
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full"
          />
          <motion.div
            animate={{ 
              rotate: [360, 0],
              scale: [1, 1.3, 1]
            }}
            transition={{ 
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full"
          />
          
          <motion.h2 
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-4 relative z-10"
          >
            Ready to Track Your Next Move?
          </motion.h2>
          
          <motion.p 
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl mb-8 opacity-90 max-w-3xl mx-auto relative z-10"
          >
            Join thousands of job seekers who are already using NextMove to organize their job search and land better opportunities.
          </motion.p>
          
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-4 justify-center relative z-10"
          >
            <motion.button 
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 10px 30px rgba(255,255,255,0.3)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/register')}
              className="bg-white text-primary px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Free Today
            </motion.button>
            <motion.button 
              whileHover={{ 
                scale: 1.05,
                backgroundColor: "rgba(255,255,255,0.1)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="border border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Already have an account?
            </motion.button>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="bg-light-surface dark:bg-dark-surface border-t border-light-border dark:border-dark-border py-12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            variants={staggerContainer}
            viewport={{ once: true }}
            className="grid md:grid-cols-4 gap-8"
          >
            <motion.div variants={fadeInUp} className="col-span-2">
              <motion.h3 
                whileHover={{ scale: 1.05 }}
                className="text-2xl font-bold text-primary mb-4 cursor-pointer"
              >
                NextMove
              </motion.h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4 max-w-md">
                A comprehensive job application tracking system built with modern technologies and production-ready practices.
              </p>
              <div className="flex space-x-4">
                {[
                  // Twitter icon
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>,
                  // GitHub icon  
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>,
                  // LinkedIn icon
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                ].map((icon, _index) => (
                  <motion.a
                    key={_index}
                    whileHover={{ 
                      scale: 1.2,
                      y: -2,
                      color: "var(--primary)"
                    }}
                    whileTap={{ scale: 0.9 }}
                    href="#" 
                    className="text-light-text-secondary dark:text-dark-text-secondary hover:text-primary transition-colors"
                  >
                    {icon}
                  </motion.a>
                ))}
              </div>
            </motion.div>
            
            <motion.div variants={fadeInUp}>
              <h4 className="font-semibold text-light-text dark:text-dark-text mb-4">Product</h4>
              <ul className="space-y-2">
                {['Features', 'Pricing', 'API', 'Documentation'].map((item) => (
                  <motion.li key={item}>
                    <motion.button
                      whileHover={{ x: 5 }}
                      onClick={() => item === 'Features' || item === 'Pricing' ? scrollToSection(item.toLowerCase()) : null}
                      className="text-light-text-secondary dark:text-dark-text-secondary hover:text-primary transition-colors text-left"
                    >
                      {item}
                    </motion.button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            
            <motion.div variants={fadeInUp}>
              <h4 className="font-semibold text-light-text dark:text-dark-text mb-4">Support</h4>
              <ul className="space-y-2">
                {['Help Center', 'Contact Us', 'Privacy Policy', 'Terms of Service'].map((item) => (
                  <motion.li key={item}>
                    <motion.a
                      whileHover={{ x: 5 }}
                      href="#" 
                      className="text-light-text-secondary dark:text-dark-text-secondary hover:text-primary transition-colors"
                    >
                      {item}
                    </motion.a>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            viewport={{ once: true }}
            className="border-t border-light-border dark:border-dark-border mt-8 pt-8 text-center"
          >
            <motion.p 
              whileHover={{ scale: 1.02 }}
              className="text-light-text-secondary dark:text-dark-text-secondary"
            >
              © 2024 NextMove. All rights reserved. Built with ❤️ for job seekers everywhere.
            </motion.p>
          </motion.div>
        </div>
      </motion.footer>
    </div>
  );
}

export default LandingPage; 