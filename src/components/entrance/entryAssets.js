/**
 * Image slots for the entrance. Drop files in src/assets/entry/ named
 * street.jpg / door.png / interior.jpg and they replace the drawn scenes
 * automatically; with no files, the SVG/CSS artwork is shown instead.
 */
const files = import.meta.glob("/src/assets/entry/*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function entryImage(name) {
  const hit = Object.keys(files).find((path) => {
    const base = path.split("/").pop().split(".")[0];
    return base === name;
  });
  return hit ? files[hit] : null;
}