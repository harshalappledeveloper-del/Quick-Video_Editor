document.addEventListener('DOMContentLoaded', () => {
    const videoUpload = document.getElementById('video-upload');
    const videoPlayerContainer = document.getElementById('video-player-container');
    const videoPlayer = document.getElementById('video-player');
    const frameSlider = document.getElementById('frame-slider');
    const captureFrameBtn = document.getElementById('capture-frame');
    const screenshotLastFrameBtn = document.getElementById('screenshot-last-frame');
    
    const screenshotContainer = document.getElementById('screenshot-container');
    const canvas = document.getElementById('canvas');
    const screenshotPreview = document.getElementById('screenshot-preview');
    const downloadLink = document.getElementById('download-link');

    let videoDuration = 0;

    videoUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const fileURL = URL.createObjectURL(file);
            videoPlayer.src = fileURL;
            videoPlayerContainer.classList.remove('hidden');
            screenshotContainer.classList.add('hidden');

            // When the video is ready to play, seek to the beginning to show the first frame.
            videoPlayer.addEventListener('canplay', function onCanPlay() {
                videoPlayer.currentTime = 0;
                videoPlayer.removeEventListener('canplay', onCanPlay);
            }, { once: true });
        }
    });

    videoPlayer.addEventListener('loadedmetadata', () => {
        videoDuration = videoPlayer.duration;
        frameSlider.max = videoDuration;
        frameSlider.value = 0; // Reset slider to the beginning
    });

    videoPlayer.addEventListener('timeupdate', () => {
        frameSlider.value = videoPlayer.currentTime;
    });

    frameSlider.addEventListener('input', () => {
        videoPlayer.currentTime = frameSlider.value;
    });

    captureFrameBtn.addEventListener('click', () => {
        captureAndDisplayFrame(videoPlayer.currentTime);
    });

    screenshotLastFrameBtn.addEventListener('click', () => {
        // Go to the very end of the video to capture the last frame
        const lastFrameTime = videoDuration;
        
        videoPlayer.currentTime = lastFrameTime;

        videoPlayer.addEventListener('seeked', function onSeeked() {
            const context = canvas.getContext('2d');
            canvas.width = videoPlayer.videoWidth;
            canvas.height = videoPlayer.videoHeight;
            context.drawImage(videoPlayer, 0, 0, canvas.width, canvas.height);
            
            const dataUrl = canvas.toDataURL('image/png');
            
            // Trigger download immediately
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `last_frame_screenshot.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            videoPlayer.removeEventListener('seeked', onSeeked);
        }, { once: true });
    });

    function captureAndDisplayFrame(time) {
        videoPlayer.currentTime = time;
        videoPlayer.addEventListener('seeked', function onSeeked() {
            const context = canvas.getContext('2d');
            canvas.width = videoPlayer.videoWidth;
            canvas.height = videoPlayer.videoHeight;
            context.drawImage(videoPlayer, 0, 0, canvas.width, canvas.height);
            
            const dataUrl = canvas.toDataURL('image/png');
            screenshotPreview.src = dataUrl;
            downloadLink.href = dataUrl;

            screenshotContainer.classList.remove('hidden');
            
            videoPlayer.removeEventListener('seeked', onSeeked);
        }, { once: true });
    }
});