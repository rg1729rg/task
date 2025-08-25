import os
import requests
import pandas as pd
from datetime import datetime, timedelta
import json
from functools import lru_cache
from .config import Config

# Initialize configuration
config = Config()

class FlightDataCollector:
    """Class to handle flight data collection and processing."""
    
    def __init__(self, api_key=None):
        self.api_key = api_key or config.AVIASTACK_API_KEY
        self.base_url = "http://api.aviationstack.com/v1"
        
        # Cache for storing API responses (in-memory for this example)
        self.cache = {}
    
    def _make_api_request(self, endpoint, params=None):
        """Make a request to the AviationStack API."""
        if params is None:
            params = {}
            
        # Add API key to parameters
        params['access_key'] = self.api_key
        
        # Create cache key
        cache_key = f"{endpoint}?{json.dumps(params, sort_keys=True)}"
        
        # Check cache first
        if cache_key in self.cache:
            return self.cache[cache_key]
        
        try:
            # Make the API request
            response = requests.get(f"{self.base_url}/{endpoint}", params=params)
            response.raise_for_status()
            
            # Parse the response
            data = response.json()
            
            # Cache the response
            self.cache[cache_key] = data
            
            return data
            
        except requests.exceptions.RequestException as e:
            print(f"Error making API request: {e}")
            # Return mock data if API fails (for development)
            return self._get_mock_data(endpoint, params)
    
    def _get_mock_data(self, endpoint, params):
        """Return mock data for development when API is not available."""
        if 'flights' in endpoint:
            # Generate mock flight data
            return {
                'data': [
                    {
                        'flight_date': '2023-11-15',
                        'flight_status': 'scheduled',
                        'departure': {
                            'airport': 'Sydney Airport',
                            'iata': 'SYD',
                            'scheduled': '2023-11-15T08:00:00+11:00',
                            'estimated': '2023-11-15T08:00:00+11:00',
                            'delay': None
                        },
                        'arrival': {
                            'airport': 'Melbourne Airport',
                            'iata': 'MEL',
                            'scheduled': '2023-11-15T09:30:00+11:00',
                            'estimated': '2023-11-15T09:30:00+11:00',
                            'delay': None
                        },
                        'airline': {
                            'name': 'Qantas',
                            'iata': 'QF'
                        },
                        'flight': {
                            'number': '400',
                            'iata': 'QF400'
                        },
                        'price': 199.99
                    },
                    # Add more mock flights as needed
                ]
            }
        return {'data': []}
    
    def get_flight_prices(self, origin, destination, date_from, date_to, **kwargs):
        """Get flight prices for a specific route and date range."""
        params = {
            'dep_iata': origin,
            'arr_iata': destination,
            'flight_date': f"{date_from},{date_to}",
            **kwargs
        }
        return self._make_api_request('flights', params)
    
    def get_airport_autocomplete(self, search_term):
        """Get airport suggestions based on search term."""
        # This would typically call an API endpoint for airport search
        # For now, return a static list of Australian airports
        airports = [
            {'code': 'SYD', 'name': 'Sydney Airport', 'city': 'Sydney'},
            {'code': 'MEL', 'name': 'Melbourne Airport', 'city': 'Melbourne'},
            {'code': 'BNE', 'name': 'Brisbane Airport', 'city': 'Brisbane'},
            {'code': 'PER', 'name': 'Perth Airport', 'city': 'Perth'},
            {'code': 'ADL', 'name': 'Adelaide Airport', 'city': 'Adelaide'},
            {'code': 'CBR', 'name': 'Canberra Airport', 'city': 'Canberra'},
            {'code': 'HBA', 'name': 'Hobart Airport', 'city': 'Hobart'},
            {'code': 'DRW', 'name': 'Darwin International Airport', 'city': 'Darwin'},
            {'code': 'CNS', 'name': 'Cairns Airport', 'city': 'Cairns'},
            {'code': 'OOL', 'name': 'Gold Coast Airport', 'city': 'Gold Coast'}
        ]
        
        search_term = search_term.upper()
        return [airport for airport in airports 
                if (search_term in airport['code']) or 
                   (search_term in airport['name'].upper()) or
                   (search_term in airport['city'].upper())]

def process_flight_data(raw_data):
    """Process raw flight data into a more usable format."""
    if not raw_data or 'data' not in raw_data:
        return []
    
    processed = []
    for flight in raw_data['data']:
        try:
            processed.append({
                'airline': flight.get('airline', {}).get('name', 'Unknown'),
                'flight_number': flight.get('flight', {}).get('iata', 'N/A'),
                'departure': {
                    'airport': flight.get('departure', {}).get('airport', 'Unknown'),
                    'iata': flight.get('departure', {}).get('iata', 'N/A'),
                    'scheduled': flight.get('departure', {}).get('scheduled', 'N/A'),
                    'terminal': flight.get('departure', {}).get('terminal'),
                    'gate': flight.get('departure', {}).get('gate')
                },
                'arrival': {
                    'airport': flight.get('arrival', {}).get('airport', 'Unknown'),
                    'iata': flight.get('arrival', {}).get('iata', 'N/A'),
                    'scheduled': flight.get('arrival', {}).get('scheduled', 'N/A'),
                    'terminal': flight.get('arrival', {}).get('terminal'),
                    'gate': flight.get('arrival', {}).get('gate')
                },
                'status': flight.get('flight_status', 'unknown').capitalize(),
                'price': flight.get('price', 0),
                'currency': 'AUD',
                'duration': flight.get('flight_time', 'N/A')
            })
        except Exception as e:
            print(f"Error processing flight data: {e}")
            continue
    
    return processed

# Global instance of the flight data collector
flight_collector = FlightDataCollector()

# Public functions for use in routes
def fetch_flight_data(params):
    """Fetch flight data using the provided parameters."""
    return flight_collector.get_flight_prices(
        origin=params.get('origin'),
        destination=params.get('destination'),
        date_from=params.get('date_from'),
        date_to=params.get('date_to'),
        adults=params.get('adults', 1),
        currency=params.get('currency', 'AUD')
    )
