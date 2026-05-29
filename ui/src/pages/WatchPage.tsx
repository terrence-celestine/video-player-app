import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom';
import ReactPlayer from "react-player"

export const WatchPage = () => {
    const { id } = useParams();
    const [video, setVideo] = useState<any>(null);
    const [resumeTime, setResumeTime] = useState<number | null>(null);
    const playerRef = useRef<HTMLVideoElement | null>(null);

    useEffect(() => {
        if (!id) return;

        fetch(`http://localhost:3000/api/videos/${id}`)
          .then(res => res.json())
          .then(data => setVideo(data));

        fetch(`http://localhost:3000/api/progress/${id}`)
          .then(res => res.json())
          .then(data => {
            const seconds = parseFloat(data.time);
            if (Number.isFinite(seconds) && seconds > 0) {
              setResumeTime(seconds);
            }
          })
          .catch(err => console.error("Could not fetch progress:", err));
    }, [id])

    const saveProgress = async (seconds: number) => {
      if (!id) return;
      try {
        await fetch(`http://localhost:3000/api/progress/${id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ time: seconds })
        });
      } catch (error) {
        console.error("Failed to save progress:", error);
      }
    };

    const applyResumeTime = () => {
      if (resumeTime == null || !playerRef.current) return;
      playerRef.current.currentTime = resumeTime;
    };

    useEffect(() => {
      applyResumeTime();
    }, [resumeTime, video]);

    if (!video) return <div>Loading...</div>

  return (
    <div>
        <h1>{video.title}</h1>
        <ReactPlayer
          ref={playerRef}
          src={video.video_url}
          controls={true}
          width="100%"
          height="500px"
          onLoadedMetadata={applyResumeTime}
          onTimeUpdate={(event) => {
            const playedSeconds = event.currentTarget.currentTime;
            if (Math.floor(playedSeconds) % 5 === 0) {
              saveProgress(playedSeconds);
            }
          }}
        />
        </div>
  )
}
