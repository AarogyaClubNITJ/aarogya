import { useState, useEffect } from 'react';

const VisitCounter = () => {
  const [showIframe, setShowIframe] = useState(false);

  useEffect(() => {
    setShowIframe(true);
  }, []);

  if (!showIframe) return null;

  return (
    <div className="hidden sm:inline-flex items-center justify-center rounded-lg bg-white/95 px-2 py-0.5 shadow-sm overflow-hidden">
      <iframe
        src="/visitor-counter.html"
        title="Visitor Counter"
        style={{
          width: '120px',
          height: '32px',
          overflow: 'hidden',
          border: 0,
        }}
        scrolling="no"
      />
    </div>
  );
};

export default VisitCounter;
