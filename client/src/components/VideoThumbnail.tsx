import React, { useEffect, useRef, useState } from "react";

interface VideoThumbnailProps {
  src: string;
  alt?: string;
  style?: React.CSSProperties;
}

export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  src,
  alt,
  style,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [thumbnailReady, setThumbnailReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => {
      // Переход на 50-й кадр (примерно 1.67 секунды при 30fps)
      video.currentTime = 1.67;
    };

    const handleSeeked = () => {
      setThumbnailReady(true);
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("seeked", handleSeeked);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("seeked", handleSeeked);
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={`http://localhost:3000${src}`}
      // alt={alt}
      style={{
        ...style,
        opacity: thumbnailReady ? 1 : 0.5,
        transition: "opacity 0.3s",
      }}
      muted
      preload="metadata"
    />
  );
};
