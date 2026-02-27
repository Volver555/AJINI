import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { User } from '../entities/user.entity';
import { Admin } from '../entities/admin.entity';
import { Vehicle } from '../entities/vehicle.entity';
import { Trip } from '../entities/trip.entity';
import { Station } from '../entities/station.entity';

config();

const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'pfecovoiturage',
  entities: ['src/entities/**/*.entity.ts'],
  synchronize: false,
});

async function seed() {
  try {
    await dataSource.initialize();
    console.log('Database connected');

    const userRepo = dataSource.getRepository(User);
    const adminRepo = dataSource.getRepository(Admin);
    const vehicleRepo = dataSource.getRepository(Vehicle);
    const tripRepo = dataSource.getRepository(Trip);
    const stationRepo = dataSource.getRepository(Station);

    // Seed Admin
    const existingAdmin = await adminRepo.findOne({ where: { emailAdmin: 'ymohammed44@gmail.com' } });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = adminRepo.create({
        nomAdmin: 'YACOUBI',
        prenomAdmin: 'Mohammed',
        telephoneAdmin: '0715552809',
        emailAdmin: 'ymohammed44@gmail.com',
        photoAdmin: 'Admin-Profile-PNG-Clipart.png',
        password: hashedPassword,
      });
      await adminRepo.save(admin);
      console.log('Admin seeded');
    }

    // Seed Sample Users
    const users = await userRepo.find();
    if (users.length === 0) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      const user1 = userRepo.create({
        nom: 'Yacoubi',
        prenom: 'Mohammed',
        sexe: 'homme',
        dateNaissance: new Date('2004-06-16'),
        ville: 'Berkane',
        telephone: '0713243689',
        email: 'yacoubim@gmail.com',
        photo: '219983.png',
        noPermis: '42/121212',
        password: hashedPassword,
        dateInscription: new Date(),
      });
      const savedUser1 = await userRepo.save(user1);

      const vehicle1 = vehicleRepo.create({
        userId: savedUser1.id,
        marque: 'Volkswagen',
        modele: '2016',
        couleur: 'Gris',
        nombreDePlace: 7,
        categories: 'Touran',
      });
      await vehicleRepo.save(vehicle1);

      const user2 = userRepo.create({
        nom: 'Atal',
        prenom: 'Marouane',
        sexe: 'homme',
        dateNaissance: new Date('2003-06-12'),
        ville: 'Berkane',
        telephone: '0645232445',
        email: 'Marait@gmail.com',
        photo: '4305692.png',
        noPermis: '12/342',
        password: hashedPassword,
        dateInscription: new Date(),
      });
      const savedUser2 = await userRepo.save(user2);

      const vehicle2 = vehicleRepo.create({
        userId: savedUser2.id,
        marque: 'Nissan',
        modele: '2014',
        couleur: 'Blanche',
        nombreDePlace: 7,
      });
      await vehicleRepo.save(vehicle2);

      console.log('Users and vehicles seeded');
    }

    // Seed Sample Trips
    const trips = await tripRepo.find();
    if (trips.length === 0) {
      const users = await userRepo.find({ relations: ['vehicle'] });
      const drivers = users.filter(u => u.vehicle);

      if (drivers.length > 0) {
        const trip1 = tripRepo.create({
          userId: drivers[0].id,
          villeDepart: 'Berkane',
          villeArrive: 'Oujda',
          dateDepart: new Date('2024-12-10'),
          heureDepart: '12:04:00',
          prix: 45,
          nombrePlace: 2,
        });
        const savedTrip1 = await tripRepo.save(trip1);

        const station1 = stationRepo.create({
          trajetId: savedTrip1.id,
          description: 'Fés',
        });
        await stationRepo.save(station1);

        const trip2 = tripRepo.create({
          userId: drivers[0].id,
          villeDepart: 'Tanger',
          villeArrive: 'Tétouan',
          dateDepart: new Date('2024-12-15'),
          heureDepart: '12:03:00',
          prix: 25,
          nombrePlace: 1,
        });
        await tripRepo.save(trip2);

        console.log('Trips seeded');
      }
    }

    console.log('Seeding completed successfully');
    await dataSource.destroy();
  } catch (error) {
    console.error('Error seeding database:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

seed();

