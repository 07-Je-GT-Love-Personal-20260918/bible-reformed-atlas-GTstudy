"""Create a regional Web Mercator basemap from Natural Earth public-domain GeoJSON."""
import argparse
import json
import math
from hashlib import sha256
from pathlib import Path
from shapely.geometry import box, shape

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('directory', type=Path, help='Directory with land.geojson, lakes.geojson and rivers.geojson')
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
extent = [-23, 0, 75, 62]
region = box(*extent)
world = 65536


def project(coordinate):
    longitude, latitude = coordinate[:2]
    return (
        round((longitude + 180) / 360 * world, 1),
        round((1 - math.asinh(math.tan(math.radians(latitude))) / math.pi) / 2 * world, 1)
    )


def line(coordinates):
    return 'M' + 'L'.join(f'{x:g},{y:g}' for x, y in map(project, coordinates))


def path(geometry):
    if geometry.is_empty:
        return ''
    if geometry.geom_type == 'Polygon':
        return ''.join(line(ring.coords) + 'Z' for ring in [geometry.exterior, *geometry.interiors])
    if geometry.geom_type == 'LineString':
        return line(geometry.coords)
    if hasattr(geometry, 'geoms'):
        return ''.join(map(path, geometry.geoms))
    return ''


layers = {}
sources = {}
for layer in ('land', 'lakes', 'rivers'):
    file = args.directory / f'{layer}.geojson'
    raw = file.read_bytes()
    sources[layer] = sha256(raw).hexdigest()
    vectors = json.loads(raw)['features']
    clipped = (shape(feature['geometry']).intersection(region).simplify(.009) for feature in vectors)
    layers[layer] = ''.join(map(path, clipped))

target = root / 'data' / 'geo-basemap.json'
target.write_text(json.dumps({
    'source': 'https://www.naturalearthdata.com/downloads/50m-physical-vectors/',
    'license': 'Public Domain',
    'extent': extent,
    'world': world,
    'hashes': sources,
    'paths': layers,
}, separators=(',', ':'))+'\n', encoding='utf-8')
print(f'{target.name}: {target.stat().st_size:,} bytes.')