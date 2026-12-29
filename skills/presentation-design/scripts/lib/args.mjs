// Splits argv into positional arguments, flags and options with a value.
export function readArgs(argv, withValue = []) {
  const out = { files: [], flags: new Set(), values: {} };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) out.files.push(arg);
    else if (withValue.includes(arg.slice(2))) out.values[arg.slice(2)] = argv[++i];
    else out.flags.add(arg.slice(2));
  }
  return out;
}
