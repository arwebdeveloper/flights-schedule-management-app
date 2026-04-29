# Teleport Flight Schedule Management

React + JavaScript implementation of the Teleport senior developer assessment.

## Stack

- React with Vite
- Tailwind CSS
- Ant Design
- react-window for virtual scrolling

## Setup

```bash
yarn install
yarn dev
```

The dev server runs at `http://127.0.0.1:3000`.

## Features

- Virtualized flight schedule table
- Search by flight number, origin, or destination
- AND-combined filters for date range, operating days, status, AOC, and body type
- Inline editing for STD, STA, start date, end date, and status
- Simulated async save with row loading state and failure rollback
- Immediate Active/Inactive status toggle
- Single-row delete and multi-select bulk delete
- Local JSON data management with no backend
