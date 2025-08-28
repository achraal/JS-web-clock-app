function startClock() {
    const clockElement = document.getElementById('clock');
    const dateElement = document.getElementById('date');
    const setAlarmBtn = document.getElementById('setAlarmBtn');
    const alarmStatus = document.getElementById('alarmStatus');

    let alarmTime = null;
    let alarmTimeout = null;
    let notificationShown = false;

    // Function to play beep sound
    function playBeep() {
        const beep = new AudioContext();
        const oscillator = beep.createOscillator();
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(1000, beep.currentTime); // 1000 Hz beep
        oscillator.connect(beep.destination);
        oscillator.start();
        oscillator.stop(beep.currentTime + 1); // 1 second beep
    }

    // Ask user for alarm time in HH:MM (24-hour) format
    setAlarmBtn.addEventListener('click', () => {
        const userInput = prompt("Enter alarm time (HH:MM, 24-hour format):", "14:30");
        if (!userInput) return;

        // Validate input format
        const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;
        if (!timePattern.test(userInput)) {
            alert("Invalid time format. Please enter in HH:MM 24-hour format.");
            return;
        }

        alarmTime = userInput;
        notificationShown = false;
        alarmStatus.textContent = `Alarm set for ${alarmTime}`;
    });

    function updateClock() {
        const now = new Date();

        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const dateString = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        clockElement.textContent = timeString;
        dateElement.textContent = dateString;

        if (alarmTime) {
            // Get current time in HH:MM
            const currentHHMM = now.toTimeString().slice(0, 5);

            // Calculate time difference in minutes
            const [alarmHH, alarmMM] = alarmTime.split(':').map(Number);
            const alarmDate = new Date(now);
            alarmDate.setHours(alarmHH, alarmMM, 0, 0);

            const diffMs = alarmDate - now;
            const diffMin = diffMs / 60000;

            // Show notification one minute before alarm
            if (diffMin <= 1 && diffMin > 0 && !notificationShown) {
                notificationShown = true;
                showNotification(`Alarm will ring at ${alarmTime} in 1 minute!`);
            }

            // When alarm time reached or passed, beep and clear alarm
            if (currentHHMM === alarmTime) {
                playBeep();
                alarmStatus.textContent = 'Alarm ringing!';
                alarmTime = null;
            }
        }
    }

    // Request notification permission and show notification
    function showNotification(message) {
        if (Notification.permission === 'granted') {
            new Notification(message);
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification(message);
                } else {
                    alert(message); // fallback alert if notifications denied
                }
            });
        } else {
            alert(message); // fallback alert
        }
    }

    updateClock();
    setInterval(updateClock, 1000);
}

let beepContext = null;
let beepOscillator = null;

function playBeep() {
    if (beepContext) return; // Already playing

    beepContext = new AudioContext();
    beepOscillator = beepContext.createOscillator();
    beepOscillator.type = 'square';
    beepOscillator.frequency.setValueAtTime(1000, beepContext.currentTime);
    beepOscillator.connect(beepContext.destination);
    beepOscillator.start();
}

function stopBeep() {
    if (beepOscillator) {
        beepOscillator.stop();
        beepOscillator.disconnect();
        beepOscillator = null;
    }
    if (beepContext) {
        beepContext.close();
        beepContext = null;
    }
}
