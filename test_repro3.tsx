import React from 'react';

const obj = {
  logs: [
    `[Monat ${turn}] Test`,
  ],
};

export function Comp() {
  return <div>{obj.logs[0]}</div>;
}