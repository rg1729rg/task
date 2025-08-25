from flask import Blueprint, render_template, jsonify, request
from .data_collector import fetch_flight_data, process_flight_data
from collections import defaultdict
from datetime import datetime, timedelta

# In-memory storage for route searches (in a production app, use a database)
route_searches = defaultdict(int)
last_updated = datetime.now()

# Create a Blueprint for the main routes
main = Blueprint('main', __name__)

@main.route('/')
def index():
    """Render the main dashboard page."""
    return render_template('index.html')

@main.route('/api/flight-data', methods=['GET'])
def get_flight_data():
    """
    API endpoint to fetch flight data based on query parameters.
    Expected query parameters:
    - origin: Origin airport/city code (e.g., 'SYD')
    - destination: Destination airport/city code (e.g., 'MEL')
    - start_date: Start date in YYYY-MM-DD format
    - end_date: End date in YYYY-MM-DD format
    """
    # Get query parameters
    origin = request.args.get('origin', 'SYD')  # Default to Sydney
    destination = request.args.get('destination', 'MEL')  # Default to Melbourne
    
    # Update route search count
    update_route_search(origin, destination)
    
    params = {
        'origin': origin,
        'destination': destination,
        'date_from': request.args.get('start_date'),
        'date_to': request.args.get('end_date'),
        'adults': request.args.get('adults', 1),
        'currency': 'AUD'
    }
    
    try:
        # Fetch and process flight data
        raw_data = fetch_flight_data(params)
        processed_data = process_flight_data(raw_data)
        return jsonify({
            'status': 'success',
            'data': processed_data
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

def update_route_search(origin, destination):
    """Update the search count for a route"""
    route = f"{origin.upper()}-{destination.upper()}"
    route_searches[route] = route_searches.get(route, 0) + 1
    return route_searches

@main.route('/api/trends', methods=['GET'])
def get_trends():
    """
    API endpoint to get trend analysis for flight data.
    Returns popular routes based on search history.
    """
    # Clean up old searches (older than 30 days)
    global last_updated
    if datetime.now() - last_updated > timedelta(days=1):  # Clean up once per day
        # In a real app, we'd clean up old entries from the database
        last_updated = datetime.now()
    
    # Convert route searches to the format expected by the frontend
    popular_routes = [{'route': route, 'searches': count} 
                     for route, count in sorted(route_searches.items(), 
                                             key=lambda x: x[1], 
                                             reverse=True)][:10]  # Top 10 routes
    
    # If no searches yet, provide some default data
    if not popular_routes:
        popular_routes = [
            {'route': 'SYD-MEL', 'searches': 1500},
            {'route': 'SYD-BNE', 'searches': 1200},
            {'route': 'MEL-BNE', 'searches': 1000},
        ]
    
    return jsonify({
        'status': 'success',
        'trends': {
            'popular_routes': popular_routes,
            'price_trends': {
                'SYD-MEL': {'current': 150, 'change': -5, 'trend': 'decreasing'},
                'SYD-BNE': {'current': 180, 'change': 10, 'trend': 'increasing'},
            },
            'peak_times': {
                'morning': 35,
                'afternoon': 45,
                'evening': 20
            }
        }
    })
