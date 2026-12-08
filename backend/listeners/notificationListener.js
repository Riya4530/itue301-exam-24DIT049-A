const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

function registerNotificationListener() {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on('parcel-booked', (payload) => {
    const startTime = new Date().toISOString();
    const { trackingId, destinationCity, email } = payload || {};

    console.log(
      `[NOTIFY] start | ${startTime} | trackingId=${trackingId} | destination=${destinationCity} | email=${email}`
    );

    // Simulate a 2-second SMS notification without blocking the HTTP response
    setTimeout(() => {
      try {
        const doneTime = new Date().toISOString();
        console.log(
          `[NOTIFY] done  | ${doneTime} | trackingId=${trackingId} | SMS sent to ${email}`
        );
      } catch (error) {
        console.error(`[NOTIFY] error | ${error.message}`);
      }
    }, 2000);
  });
}

module.exports = registerNotificationListener;
