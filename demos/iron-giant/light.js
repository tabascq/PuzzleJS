puzzleValidators["light"] = {
    getDescription: function(puzzleGrid, param) { return("All cells are illuminated, and the count of all lights directly adjacent to a number matches the number."); },
    validate: function(puzzleGrid, param) {
        let map = [ ];
        let rows = puzzleGrid.getRows();

        for (let row = 0; row < rows.length; row++) {
            map.push([]);
            for (let col = 0; col < rows[row].length; col++) {
                let cell = rows[row][col];
                map[row][col] = { cell: cell, row: row, col: col, wall: cell.extraStyleIndex() == 1, beacon: cell.fillIndex() == 1, number: cell.text() };
            }
        }

        let illuminateBeacon = function(row, col, drow, dcol) {
            let origCell = map[row][col].cell;
            while (true) {
                row += drow;
                if (row >= rows.length || row < 0) return;
                col += dcol;
                if (col >= rows[row].length || col < 0) return;
                if (map[row][col].wall) return;

                map[row][col].lit = true;
                map[row][col].cell.setEphemeralClass("lit");
                if (map[row][col].beacon) { map[row][col].cell.fail(); origCell.fail(); }
            }
        }

        for (let row = 0; row < rows.length; row++) {
            for (let col = 0; col < rows[row].length; col++) {
                if (map[row][col].beacon) {
                    map[row][col].lit = true;
                    map[row][col].cell.setEphemeralClass("lit");
                    illuminateBeacon(row, col, -1, 0);
                    illuminateBeacon(row, col, 1, 0);
                    illuminateBeacon(row, col, 0, -1);
                    illuminateBeacon(row, col, 0, 1);
                } 
            }
        }

        for (let row = 0; row < rows.length; row++) {
            for (let col = 0; col < rows[row].length; col++) {
                if (!map[row][col].wall && !map[row][col].lit) { map[row][col].cell.incomplete(); }

                if (map[row][col].number) {
                    let complete = true;
                    let beaconCount = 0;
                    let targetBeaconCount = parseInt(map[row][col].number);

                    if (row > 0) { if (!map[row - 1][col].lit && !map[row - 1][col].wall) complete = false; if (map[row - 1][col].beacon) beaconCount++; }
                    if (row < rows.length - 1) { if (!map[row + 1][col].lit && !map[row + 1][col].wall) complete = false; if (map[row + 1][col].beacon) beaconCount++; }
                    if (col > 0) { if (!map[row][col - 1].lit && !map[row][col - 1].wall) complete = false; if (map[row][col - 1].beacon) beaconCount++; }
                    if (col < rows[row].length - 1) { if (!map[row][col + 1].lit && !map[row][col + 1].wall) complete = false; if (map[row][col + 1].beacon) beaconCount++; }

                    if (beaconCount > targetBeaconCount) { map[row][col].cell.fail(); }
                    if (beaconCount < targetBeaconCount) { if (complete) map[row][col].cell.fail(); else map[row][col].cell.incomplete(); }
                }
            }
        }
    }
};