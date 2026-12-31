"""Run the supplied synthetic, single-order cohort in an in-memory SQLite database."""
import argparse
import csv
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(window=90, claims=True, supplier=True, report=True):
    db = sqlite3.connect(':memory:')
    try:
        db.execute("CREATE TABLE events(person TEXT,age_band TEXT,day INTEGER,source TEXT,event TEXT,detail TEXT)")
        with (ROOT / 'examples/events.csv').open(encoding='utf-8', newline='') as infile:
            rows = csv.reader(infile)
            next(rows)
            db.executemany('INSERT INTO events VALUES(?,?,?,?,?,?)', rows)
        query = (ROOT / 'tools/cohort.sql').read_text(encoding='utf-8')
        result = db.execute(query,dict(window=window, claims=int(claims), supplier=int(supplier), report=int(report)))
        return [list(c[0] for c in result.description)] + result.fetchall()
    finally:
        db.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--window', type=int, choices=(30,60,90), default=90)
    for feed in ('claims','supplier','report'):
        parser.add_argument('--no-'+feed, action='store_true')
    args = parser.parse_args()
    csv.writer(sys.stdout,lineterminator='\n').writerows(run(args.window, not args.no_claims,
                                                       not args.no_supplier, not args.no_report))
