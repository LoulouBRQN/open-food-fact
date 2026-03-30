    window.addEventListener('load', function () {
      let selectedDeviceId;
      const codeReader = new ZXing.BrowserMultiFormatReader();
      console.log('ZXing code reader initialized');
      codeReader.listVideoInputDevices()
        .then((videoInputDevices) => {
          const sourceSelect = document.getElementById('sourceSelect');
          selectedDeviceId = videoInputDevices[0].deviceId;
          if (videoInputDevices.length >= 1) {
            videoInputDevices.forEach((element) => {
              const sourceOption = document.createElement('option');
              sourceOption.text = element.label;
              sourceOption.value = element.deviceId;
              sourceSelect.appendChild(sourceOption);
            })

            sourceSelect.onchange = () => {
              selectedDeviceId = sourceSelect.value;
            };

            const sourceSelectPanel = document.getElementById('sourceSelectPanel');
            sourceSelectPanel.style.display = 'block';
          }

          document.getElementById('startButton').addEventListener('click', () => {
		    navigator.mediaDevices.getUserMedia({ video: true })
			.then(() => {
				codeReader.decodeFromVideoDevice(selectedDeviceId, 'video', (result, err) => {
				  if (result) {
					console.log(result);
					console.log(ZXing.BarcodeFormat.EAN_13 == result.format);
					document.getElementById('result').innerHTML = result.text;
					codeReader.reset();
				  }
				  if (err && !(err instanceof ZXing.NotFoundException)) {
					console.error(err);
					document.getElementById('result').innerHTML = err;
				  }
				});
			  })
			.catch((err) => {
			  console.error("User doesn't allowed to access camera or an error occurred:", err);
			});	
			
            console.log(`Started continous decode from camera with id ${selectedDeviceId}`);
          });

          document.getElementById('resetButton').addEventListener('click', () => {
            codeReader.reset();
            document.getElementById('result').innerHTML = '';;
            console.log('Reset.');
          });

        })
        .catch((err) => {
          console.error(err)
        })
    })