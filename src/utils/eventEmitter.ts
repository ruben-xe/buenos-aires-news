const listeners = new Map();

const emit = (event, data) => {
  const callbacks = listeners.get(event) || [];
  callbacks.forEach((callback) => callback(data));
};

const on = (event, callback) => {
  const callbacks = listeners.get(event) || [];
  listeners.set(event, [...callbacks, callback]);
  return () => {
    const callbacks = listeners.get(event) || [];
    listeners.set(event, callbacks.filter((cb) => cb !== callback));
  };
};

export default { emit, on };