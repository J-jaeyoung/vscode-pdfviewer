import * as path from 'path';

/** Where a `vscode://tomoki1207.pdf/goto?file=..&page=..&y=..` link points. */
export interface GotoTarget {
  file: string;
  /** 1-based. */
  page: number;
  /** Fraction of the page's height to put at the top of the view (0 = top). */
  y: number;
}

/**
 * Parses the query of a goto link; undefined if it does not name a PDF by
 * absolute path. VS Code hands over the query already percent-decoded, so a
 * file name may contain a bare `&`, `+` or `%`: only the known parameter names
 * separate values, and the file is not decoded again.
 */
export function parseGotoQuery(query: string): GotoTarget | undefined {
  const params: { [name: string]: string } = {};
  const parts = query.split(/(?:^|&)(file|page|y)=/);
  for (let i = 1; i + 1 < parts.length; i += 2) {
    params[parts[i]] = parts[i + 1];
  }
  const file = params.file;
  if (!file || !/\.pdf$/i.test(file) || !path.isAbsolute(file)) {
    return undefined;
  }
  const page = parseInt(params.page, 10);
  const y = parseFloat(params.y);
  return {
    file,
    page: page >= 1 ? page : 1,
    y: y >= 0 ? Math.min(y, 1) : 0,
  };
}

/**
 * Whether `file` is on a network share other than WSL's. Any web page can
 * offer a goto link, and merely looking at `\\host\share` makes Windows sign
 * in to that host.
 */
export function isNetworkPath(file: string): boolean {
  return (
    /^[\\/]{2}/.test(file) &&
    !/^[\\/]{2}(wsl\.localhost|wsl\$)[\\/]/i.test(file)
  );
}
