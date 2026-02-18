const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");

fileInput.addEventListener("change", () => {
  fileName.innerText = fileInput.files[0]?.name || "Click to upload CSV";
});
function analyzeCSV() {

  const file = fileInput.files[0];
  if (!file) {
    alert("Please upload a CSV file");
    return;
  }

  const loader = document.getElementById("loader");
  const output = document.getElementById("output");

  output.innerHTML = "";
  loader.style.display = "block";

  const reader = new FileReader();

  reader.onload = function (e) {

    const text = e.target.result;
    const rows = text.trim().split("\n").map(r => r.split(","));
    const data = rows.slice(1);

    if (data.length === 0) {
      alert("CSV has no data");
      return;
    }

    const totalRows = data.length;
    const totalColumns = data[0].length;
    const totalCells = totalRows * totalColumns;

    let missingValues = 0;
    let duplicateRows = 0;
    let duplicateCells = 0;

    let missingCellDetails = [];
    let duplicateCellDetails = [];

    const seenRows = new Set();
    const columnValueSets = Array.from(
      { length: totalColumns },
      () => new Set()
    );

    data.forEach((row, rowIndex) => {

  row.forEach((cell, colIndex) => {

    const value = cell ? cell.trim() : "";

    if (value === "") {
      missingValues++;
      missingCellDetails.push({
        row: rowIndex + 1,
        column: colIndex + 1
      });
    }

  });

  const uniqueColumns = [0, 2];

  uniqueColumns.forEach(colIndex => {

    const value = row[colIndex] ? row[colIndex].trim() : "";
    if (!value) return;

    if (columnValueSets[colIndex].has(value)) {
      duplicateCells++;
      duplicateCellDetails.push({
        row: rowIndex + 1,
        column: colIndex + 1,
        value: value
      });
    } else {
      columnValueSets[colIndex].add(value);
    }

  });

  const rowKey = row.join("|");

  if (seenRows.has(rowKey)) {
    duplicateRows++;
  } else {
    seenRows.add(rowKey);
  }

});

    const completenessScore = (totalCells - missingValues) / totalCells;
    const uniquenessScore = (totalCells - duplicateCells) / totalCells;
    const accuracy = (completenessScore * 0.6 + uniquenessScore * 0.4) * 100;

    let missingValuesHTML = "";
    if (missingCellDetails.length > 0) {
      missingValuesHTML = `
        <div class="result-card">
          <strong>Missing Cell Locations</strong>
          <div style="max-height:150px;overflow:auto;font-size:12px;margin-top:8px;">
            ${missingCellDetails.slice(0, 30).map(m =>
              `Row ${m.row}, Column ${m.column}`
            ).join("<br>")}
          </div>
        </div>
      `;
    }

    let duplicateCellsHTML = "";
    if (duplicateCellDetails.length > 0) {
      duplicateCellsHTML = `
        <div class="result-card">
          <strong>Duplicate Cell Values</strong>
          <div style="max-height:150px;overflow:auto;font-size:12px;margin-top:8px;">
            ${duplicateCellDetails.slice(0, 30).map(d =>
              `Row ${d.row}, Column ${d.column} → ${d.value}`
            ).join("<br>")}
          </div>
        </div>
      `;
    }

    loader.style.display = "none";

    output.innerHTML = `
      <div class="result-card"><span>Total Rows</span><span>${totalRows}</span></div>
      <div class="result-card"><span>Missing Values</span><span>${missingValues}</span></div>
      <div class="result-card"><span>Duplicate Rows</span><span>${duplicateRows}</span></div>
      <div class="result-card"><span>Duplicate Cells</span><span>${duplicateCells}</span></div>
      ${missingValuesHTML}
      ${duplicateCellsHTML}
      <div class="accuracy">Accuracy: ${accuracy.toFixed(2)}%</div>
    `;

  };

  reader.readAsText(file);
}


