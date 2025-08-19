import React, { useState, useRef, useEffect } from "react";
import "./TruncatedText.css";

interface TruncatedTextProps {
  text: string;
  maxLines?: number;
  className?: string;
  tooltipClassName?: string;
  showTooltip?: boolean;
}

const TruncatedText: React.FC<TruncatedTextProps> = ({
  text,
  maxLines = 2,
  className = "",
  tooltipClassName = "",
  showTooltip = true,
}) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const [showTooltipState, setShowTooltipState] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const element = textRef.current;
        const lineHeight = parseInt(
          window.getComputedStyle(element).lineHeight
        );
        const maxHeight = lineHeight * maxLines;
        setIsTruncated(element.scrollHeight > maxHeight);
      }
    };

    checkTruncation();

    // Re-check on window resize
    const handleResize = () => checkTruncation();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, [text, maxLines]);

  const handleMouseEnter = () => {
    if (isTruncated && showTooltip) {
      setShowTooltipState(true);
    }
  };

  const handleMouseLeave = () => {
    setShowTooltipState(false);
  };

  if (!text || text.trim() === "") {
    return <span className={className}>—</span>;
  }

  return (
    <div className="truncated-text-container">
      <div
        ref={textRef}
        className={`truncated-text ${className} ${
          isTruncated ? "truncated" : ""
        }`}
        style={{
          WebkitLineClamp: maxLines,
          display: "-webkit-box",
          WebkitBoxOrient: "vertical" as const,
          overflow: "hidden",
          lineHeight: "1.4em",
          maxHeight: `${1.4 * maxLines}em`,
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {text}
      </div>

      {isTruncated && showTooltip && showTooltipState && (
        <div className={`truncated-text-tooltip ${tooltipClassName}`}>
          <div className="tooltip-content">{text}</div>
          <div className="tooltip-arrow"></div>
        </div>
      )}
    </div>
  );
};

export default TruncatedText;
