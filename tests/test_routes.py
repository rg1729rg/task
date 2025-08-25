import pytest
from app import create_app
from app.data_collector import FlightDataCollector

@pytest.fixture
def app():
    app = create_app()
    app.config['TESTING'] = True
    app.config['WTF_CSRF_ENABLED'] = False
    return app

@pytest.fixture
def client(app):
    return app.test_client()

def test_index_route(client):
    ""Test the index route returns a 200 status code."""
    response = client.get('/')
    assert response.status_code == 200
    assert b'Airline Demand Analyzer' in response.data

def test_flight_data_route(client):
    ""Test the flight data API endpoint with default parameters."""
    response = client.get('/api/flight-data?origin=SYD&destination=MEL&start_date=2023-12-01')
    assert response.status_code == 200
    data = response.get_json()
    assert 'status' in data
    assert 'data' in data

def test_trends_route(client):
    ""Test the trends API endpoint."""
    response = client.get('/api/trends')
    assert response.status_code == 200
    data = response.get_json()
    assert 'status' in data
    assert 'trends' in data
    assert 'popular_routes' in data['trends']
    assert 'price_trends' in data['trends']
    assert 'peak_times' in data['trends']

class TestFlightDataCollector:
    def test_get_airport_autocomplete(self):
        ""Test airport autocomplete functionality."""
        collector = FlightDataCollector()
        results = collector._get_mock_data('airports', {'q': 'syd'})
        assert len(results) > 0
        assert any(airport['code'] == 'SYD' for airport in results)

    def test_process_flight_data(self):
        ""Test flight data processing."""
        from app.data_collector import process_flight_data
        
        mock_data = {
            'data': [
                {
                    'flight_date': '2023-11-15',
                    'flight_status': 'scheduled',
                    'departure': {
                        'airport': 'Sydney Airport',
                        'iata': 'SYD',
                        'scheduled': '2023-11-15T08:00:00+11:00',
                        'terminal': '1',
                        'gate': '32'
                    },
                    'arrival': {
                        'airport': 'Melbourne Airport',
                        'iata': 'MEL',
                        'scheduled': '2023-11-15T09:30:00+11:00',
                        'terminal': '2',
                        'gate': '15'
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
                }
            ]
        }
        
        processed = process_flight_data(mock_data)
        assert len(processed) == 1
        assert processed[0]['airline'] == 'Qantas'
        assert processed[0]['departure']['iata'] == 'SYD'
        assert processed[0]['arrival']['iata'] == 'MEL'
