export function BackgroundBlob() {
    return (
        <>
            {/* Large blob in the center */}
            <video
                className="fixed top-1/2 left-1/2 w-[800px] h-[800px] z-1 opacity-70 rounded-full"
                autoPlay
                loop
                muted
                playsInline
                style={{
                    transform: 'translate(-50%, -50%) rotate(45deg)'
                }}
            >
                <source src="/blob.webm" type="video/webm" />
            </video>

            {/* Smaller blob in the bottom right */}
            <video
                className="fixed bottom-0 right-0 w-[500px] h-[500px] z-1 opacity-60 rounded-full"
                autoPlay
                loop
                muted
                playsInline
                style={{
                    transform: 'translate(25%, 25%)'
                }}
            >
                <source src="/blob.webm" type="video/webm" />
            </video>

            {/* Smaller blob in the top left */}
            <video
                className="fixed top-0 left-0 w-[500px] h-[500px] z-1 opacity-60 rounded-full"
                autoPlay
                loop
                muted
                playsInline
                style={{
                    transform: 'translate(-25%, -25%)'
                }}
            >
                <source src="/blob.webm" type="video/webm" />
            </video>
        </>
    );
}
