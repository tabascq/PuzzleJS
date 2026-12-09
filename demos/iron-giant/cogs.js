puzzleValidators["cogs"] = {
    // no description - hidden from validator list since it always passes
    validate: function(puzzleGrid, param) {
        for (const cell of puzzleGrid.getCells()) {
            let dirs = cell.edgeDirections();
            if ((dirs.includes("top") || dirs.includes("bottom")) &&
                (dirs.includes("left") || dirs.includes("right"))) {
                cell.setEphemeralClass("cog");
            }
        }
    }
};