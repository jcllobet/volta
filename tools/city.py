"""The numbers of src/city.js for the Python tools: LAT0, LON0, KX, KZ, SOUTH, WEST, NORTH, EAST, SIDE."""
import re
from pathlib import Path

globals().update({k: float(v) for k, v in re.findall(r'export const ([A-Z0-9]+) = (-?[\d.]+);', (Path(__file__).resolve().parents[1] / 'src/city.js').read_text())})


def project(lat, lon):
    """World metres (x east, z south) of a place on the map."""
    return (lon - LON0) * KX, -(lat - LAT0) * KZ
