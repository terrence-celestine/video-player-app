import { useEffect, useState } from 'react';
import '../App.css';
import { Link } from 'react-router-dom';

interface Video {
  id: number;
  title: string;
  thumbnail_url: string;
  category: string;
}

function Home() {
  const [videos, setVideos] = useState<Video[]>([]);

  useEffect(() => {
    // Fetching from your Express backend
    fetch('http://localhost:3000/api/videos')
      .then((res) => res.json())
      .then((data) => setVideos(data))
      .catch((err) => console.error("Error fetching videos:", err));
  }, []);

  return (
    <div className="container">
      <h1>My Video Library</h1>
      <div className="video-grid">
        {videos.map((video) => (
          <Link to={`/watch/${video.id}`} key={video.id}>
          <div className="video-card">
            <img src={video.thumbnail_url} alt={video.title} />
            <h3>{video.title}</h3>
            <span className="badge">{video.category}</span>
          </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Home;