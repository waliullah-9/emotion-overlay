<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Web Genius Zone - Emotion AI</title>
    
    <script src="https://cdn.tailwindcss.com"></script>
    
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&family=Share+Tech+Mono&display=swap" rel="stylesheet">

    <meta name="csrf-token" content="{{ csrf_token() }}">

    <script>
        window.appUrl = "{{ url('') }}";
        
        // Tailwind Config for Custom Colors
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        cyber: '#0ef',
                        neon: '#f0f',
                        darkbg: '#050505'
                    },
                    fontFamily: {
                        hud: ['Orbitron', 'sans-serif'],
                        mono: ['Share Tech Mono', 'monospace'],
                    }
                }
            }
        }
    </script>

    <style>
        /* Cyberpunk Grid Background */
        body {
            background-color: #050505;
            background-image: 
                linear-gradient(rgba(0, 238, 255, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 238, 255, 0.1) 1px, transparent 1px);
            background-size: 40px 40px;
        }

        /* The Scanner Animation */
        @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
        .scanner-line {
            position: absolute;
            width: 100%;
            height: 4px;
            background: #0ef;
            box-shadow: 0 0 10px #0ef, 0 0 20px #0ef;
            animation: scan 2s linear infinite;
            z-index: 50;
            pointer-events: none;
        }

        /* Video Flip */
        #video { transform: scaleX(-1); }
    </style>
</head>
<body class="h-screen w-full flex flex-col items-center justify-center overflow-hidden text-cyber font-hud">

    <header class="w-full max-w-6xl flex justify-between items-center p-6 border-b border-cyber/30 bg-black/60 backdrop-blur-sm">
        <div class="flex items-center gap-3">
            <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <h1 class="text-2xl font-bold tracking-widest uppercase text-white drop-shadow-[0_0_5px_rgba(0,238,255,0.8)]">
                Emotion <span class="text-cyber">Overlay</span>
            </h1>
        </div>
        <div class="font-mono text-sm text-gray-400">
            SYS.STATUS: <span class="text-green-400">ONLINE</span>
        </div>
    </header>

    <main class="flex-1 w-full max-w-6xl flex flex-col md:flex-row gap-6 p-6 items-center justify-center">

        <div class="relative group">
            <div class="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-cyber"></div>
            <div class="absolute -top-2 -right-2 w-8 h-8 border-t-2 border-r-2 border-cyber"></div>
            <div class="absolute -bottom-2 -left-2 w-8 h-8 border-b-2 border-l-2 border-cyber"></div>
            <div class="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-cyber"></div>

            <div class="relative w-[640px] max-w-full aspect-[4/3] bg-black border-2 border-gray-800 rounded-lg overflow-hidden shadow-[0_0_30px_rgba(0,238,255,0.15)]">
                
                <div class="scanner-line"></div>

                <video id="video" class="absolute top-0 left-0 w-full h-full object-cover" autoplay muted playsinline></video>
                <canvas id="overlay" class="absolute top-0 left-0 w-full h-full z-10"></canvas>
                
                <div id="loading-text" class="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
                    <p class="text-cyber animate-pulse font-mono text-lg">INITIALIZING NEURAL NET...</p>
                </div>
            </div>
        </div>

        <div class="w-full md:w-80 h-[480px] border border-gray-700 bg-black/50 backdrop-blur-md rounded-lg p-4 flex flex-col gap-4">
            <h2 class="text-xl text-white border-b border-gray-700 pb-2">System Log</h2>
            
            <div class="flex-1 overflow-hidden relative font-mono text-sm text-gray-300 space-y-2 opacity-80">
                <p>> Protocol Initiated...</p>
                <p>> Connecting to Database...</p>
                <p class="text-green-400">> Connection Secure.</p>
                <p>> Waiting for Subject...</p>
                
                <div id="history-log" class="mt-4 space-y-2">
                    </div>
            </div>

            <div class="p-3 border border-cyber/30 rounded bg-cyber/5">
                <p class="text-xs text-cyber uppercase mb-1">Current Persona</p>
                <div class="h-2 w-full bg-gray-800 rounded overflow-hidden">
                    <div class="h-full bg-cyber w-3/4 animate-pulse"></div>
                </div>
            </div>
        </div>

    </main>

    @vite(['resources/js/app.js'])
    
    <script>
        // Simple helper to hide loading screen when video starts
        const vid = document.getElementById('video');
        vid.addEventListener('playing', () => {
            document.getElementById('loading-text').style.display = 'none';
        });
    </script>
</body>
</html>