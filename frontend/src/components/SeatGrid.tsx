import type { Seat } from '../types';

type Props = {
  seats: Seat[];
  selected: Set<string>;
  onToggle: (seatId: string) => void;
};

export function SeatGrid({ seats, selected, onToggle }: Props) {
  const byRow = seats.reduce<Record<number, Seat[]>>((acc, seat) => {
    acc[seat.rowNumber] = acc[seat.rowNumber] || [];
    acc[seat.rowNumber].push(seat);
    return acc;
  }, {});

  Object.values(byRow).forEach((row) => row.sort((a, b) => a.seatNumber - b.seatNumber));

  return (
    <div className="seat-grid">
      {Object.keys(byRow)
        .map(Number)
        .sort((a, b) => a - b)
        .map((row) => (
          <div key={row} className="seat-row">
            <div className="seat-row-label">Row {row}</div>
            <div className="seat-row-seats">
              {byRow[row].map((seat) => {
                const isSelected = selected.has(seat.id);
                const disabled = seat.state !== 'AVAILABLE';
                return (
                  <button
                    key={seat.id}
                    className={`seat seat-${seat.state.toLowerCase()} ${isSelected ? 'seat-selected' : ''}`}
                    onClick={() => onToggle(seat.id)}
                    disabled={disabled}
                    title={`${seat.label} • ${seat.state}`}
                  >
                    {seat.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
}


