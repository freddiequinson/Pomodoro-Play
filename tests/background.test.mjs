import assert from "node:assert/strict";
import test from "node:test";

function event() {
  const listeners = [];
  return {
    addListener(listener) {
      listeners.push(listener);
    },
    listeners,
  };
}

function storageArea() {
  const values = {};
  return {
    get(keys, callback) {
      const names = Array.isArray(keys) ? keys : [keys];
      const result = Object.fromEntries(
        names.filter((name) => name in values).map((name) => [name, values[name]]),
      );
      if (callback) callback(result);
      return Promise.resolve(result);
    },
    set(update, callback) {
      Object.assign(values, update);
      if (callback) callback();
      return Promise.resolve();
    },
  };
}

test("START_TIMER is immediately observable through GET_STATE", async () => {
  const onMessage = event();
  const onAlarm = event();
  const createdAlarms = [];
  const clearedAlarms = [];
  const createdNotifications = [];
  globalThis.chrome = {
    action: { openPopup() {} },
    alarms: {
      clear(name) {
        clearedAlarms.push(name);
        return Promise.resolve(true);
      },
      create(name, options) {
        createdAlarms.push({ name, options });
      },
      onAlarm,
    },
    notifications: {
      clear() {},
      create(id, _options, callback) {
        createdNotifications.push(id);
        if (callback) callback("test-notification");
      },
      onButtonClicked: event(),
      onClicked: event(),
    },
    runtime: {
      getURL: (path) => `chrome-extension://test/${path}`,
      lastError: null,
      onInstalled: event(),
      onMessage,
      openOptionsPage() {},
      sendMessage: async () => undefined,
    },
    storage: { local: storageArea(), sync: storageArea() },
    tabs: { query: async () => [], sendMessage: async () => undefined },
  };

  globalThis.setInterval = () => 1;
  globalThis.clearInterval = () => undefined;
  await import(`../src/background/background.js?test=${Date.now()}`);

  const receive = onMessage.listeners[0];
  receive(
    { type: "START_TIMER", minutes: 1, seconds: 0, cycles: 1, timerType: "work" },
    {},
    () => undefined,
  );
  let observed;
  receive({ type: "GET_STATE" }, {}, (state) => {
    observed = state;
  });

  assert.deepEqual(observed, {
    timeLeft: 60,
    totalTime: 60,
    isPaused: false,
    currentCycle: 1,
    totalCycles: 1,
  });
  assert.deepEqual(createdAlarms, [
    { name: "pomodoro-timer-complete", options: { delayInMinutes: 1 } },
  ]);

  receive({ type: "PAUSE_TIMER" }, {}, () => undefined);
  assert.deepEqual(clearedAlarms, ["pomodoro-timer-complete"]);
  receive(
    { type: "START_TIMER", timerType: "work" },
    {},
    () => undefined,
  );
  assert.deepEqual(createdAlarms, [
    { name: "pomodoro-timer-complete", options: { delayInMinutes: 1 } },
    { name: "pomodoro-timer-complete", options: { delayInMinutes: 1 } },
  ]);
  receive({ type: "STOP_TIMER" }, {}, () => undefined);
  assert.deepEqual(clearedAlarms, [
    "pomodoro-timer-complete",
    "pomodoro-timer-complete",
  ]);
  receive(
    { type: "START_TIMER", minutes: 1, seconds: 0, cycles: 1, timerType: "work" },
    {},
    () => undefined,
  );

  await onAlarm.listeners[0]({ name: "pomodoro-timer-complete" });
  assert.equal(createdNotifications.includes("timer-work-complete"), true);
});
