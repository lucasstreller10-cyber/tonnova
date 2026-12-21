document.getElementById('f').addEventListener('submit', e => { e.target.action = 'https://formsubmit.co/' + encodeURIComponent(document.getElementById('m').value.trim()); });
