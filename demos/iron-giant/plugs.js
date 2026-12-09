puzzleValidators["plugs"] = {
    getDescription: function(puzzleGrid, param) { return("All wires are connected."); },
    validate: function(puzzleGrid, param) {
        let queue = [];
        let map = [ ];
        let rows = puzzleGrid.getRows();

        for (let row = 0; row < rows.length; row++) {
            map.push([]);
            for (let col = 0; col < rows[row].length; col++) {
                let cell = rows[row][col];
                let dirs = cell.pathDirections();
                let source = (row == 5 && col == 5) ? 1 : 0;
                let pathCode = 0;
                if (dirs.length == 4) { pathCode = 15; }
                else if (dirs.length == 3) { pathCode = 14; }
                else if (dirs.length == 1) { pathCode = 4; }
                else if (dirs.length == 0) { pathCode = 0; }
                else if (dirs.includes("top") && dirs.includes("bottom")) { pathCode = 5; }
                else if (dirs.includes("left") && dirs.includes("right")) { pathCode = 5; }
                else { pathCode = 6; }

                map[row][col] = { cell: cell, row: row, col: col, pathCode: pathCode, source: source };
            }
        }

        // TODO: generalize for other sizes
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 10; col++) {
                map[row][col].contents = map[row][col].source;

                if (map[row][col].source) { queue.push(row * 10 + col); }

                let rotPathCode = map[row][col].pathCode * 17;
                rotPathCode <<= map[row][col].cell.fillIndex();
                map[row][col].rotPathCode = (rotPathCode & 240)/16;
            }
        }

        while (queue.length) {
            let q = queue.pop();
            let col = q % 10;
            let row = (q - col)/10;
            map[row][col].cell.setEphemeralClass("powered"); 
            if (map[row][col].rotPathCode & 1) { this.floodToNeighbor(row, col, -1, 0, 4, map, queue); }
            if (map[row][col].rotPathCode & 4) { this.floodToNeighbor(row, col, 1, 0, 1, map, queue); }
            if (map[row][col].rotPathCode & 2) { this.floodToNeighbor(row, col, 0, 1, 8, map, queue); }
            if (map[row][col].rotPathCode & 8) { this.floodToNeighbor(row, col, 0, -1, 2, map, queue); }
        }

        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 10; col++) {
                if (!map[row][col].contents) map[row][col].cell.incomplete();
            }
        }
    },
    floodToNeighbor: function(row, col, drow, dcol, dirNeighbor, map, queue) {
        // TODO: generalize for other sizes
        let rowNeighbor = row + drow;
        if (rowNeighbor >= 10 || rowNeighbor < 0) return;
        let colNeighbor = col + dcol;
        if (colNeighbor >= 10 || colNeighbor < 0) return;

        if (!(map[rowNeighbor][colNeighbor].rotPathCode & dirNeighbor)) { map[row][col].cell.incomplete(); return; }
        if ((map[rowNeighbor][colNeighbor].contents & map[row][col].contents) == map[row][col].contents) { return; }
        map[rowNeighbor][colNeighbor].contents |= map[row][col].contents;
        queue.push(rowNeighbor * 10 + colNeighbor);        
    }
};